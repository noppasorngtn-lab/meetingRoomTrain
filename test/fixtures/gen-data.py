#!/usr/bin/env python3
"""Synthetic test data for mrr (playbook T8). Deterministic: same --seed -> same output.

Tables follow apps/api/src/common/database/migrations/001_rooms_bookings.sql.
Synthetic only: emails gen###@mrr.local, rooms E2EGEN-NN, titles start with "E2EGEN".
Bookings sit in a fixed far-future window (2031) so they never touch real or other-spec slots
and never trip the "start in the past" rule.

  pip install faker
  python test/fixtures/gen-data.py [--seed 42] [--users 12] [--out test/fixtures/out]
  docker exec -i <db-container> psql -U mrr -d mrr -v ON_ERROR_STOP=1 < test/fixtures/out/gen-data.sql

Writes gen-data.sql (cleanup + inserts) and gen-data.manifest.json (scenarios, including the
cases the DB must refuse - those are for API/E2E negative tests, not inserted).
"""
import argparse
import json
import random
import sys
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from faker import Faker

BKK = timezone(timedelta(hours=7))
BASE_DAY = datetime(2031, 3, 3, tzinfo=BKK)  # a Monday, far in the future
ROOM_CODE = "E2EGEN-{:02d}"
BLOCKING = ("PENDING_APPROVAL", "CONFIRMED", "APPROVED")  # [Explicit] exclusion constraint WHERE clause, migration 002 (checked on live DB 2026-12-02)


def q(v):
    return "NULL" if v is None else "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--users", type=int, default=12)
    ap.add_argument("--out", default=str(Path(__file__).parent / "out"))
    a = ap.parse_args()

    Faker.seed(a.seed)
    rnd = random.Random(a.seed)
    fake = Faker("en_US")
    uid = lambda: str(uuid.UUID(int=rnd.getrandbits(128), version=4))

    # users: a mix of roles; names from Faker but never an email from Faker (always @mrr.local)
    users = []
    for i in range(1, a.users + 1):
        role = "ROOM_ADMINISTRATOR" if i == 1 else "SYSTEM_ADMINISTRATOR" if i == 2 else "GENERAL_USER"
        users.append(dict(id=uid(), email=f"gen{i:03d}@mrr.local", full_name=fake.name()[:200], role=role))
    admin = users[0]
    general = [u for u in users if u["role"] == "GENERAL_USER"]

    # rooms: (suffix, status, requires_approval, capacity)
    room_specs = [
        ("no approval", "ACTIVE", False, 8),
        ("needs approval", "ACTIVE", True, 6),
        ("under maintenance", "UNDER_MAINTENANCE", False, 10),
        ("small capacity", "ACTIVE", False, 2),
    ]
    rooms = []
    for n, (label, status, appr, cap) in enumerate(room_specs, 1):
        rooms.append(dict(id=uid(), vid=uid(), code=ROOM_CODE.format(n), status=status, appr=appr, cap=cap,
                          name=f"E2EGEN {label}"[:100], approver=admin["id"] if appr else None))

    def at(day, hh, mm=0):
        return (BASE_DAY + timedelta(days=day, hours=hh, minutes=mm)).isoformat()

    bookings, manifest = [], []

    def book(room, user, title, start, end, status, scenario, note):
        bookings.append(dict(id=uid(), room=room, user=user, title=title, start=start, end=end, status=status))
        manifest.append(dict(scenario=scenario, inserted=True, room=room["code"], title=title, start=start, end=end,
                             status=status, note=note))

    r_free, r_appr, r_maint, r_small = rooms
    u = lambda k: general[k % len(general)]
    # BVA on [start,end): back-to-back is allowed (EX-mrr-001); same room, same day
    book(r_free, u(0), "E2EGEN adjacent A", at(0, 9), at(0, 10), "CONFIRMED", "adjacent-a", "ends 10:00")
    book(r_free, u(1), "E2EGEN adjacent B", at(0, 10), at(0, 11), "CONFIRMED", "adjacent-b", "starts 10:00 - no overlap [Explicit EX-mrr-001]")
    # one booking per status, each on its own day so none can collide
    for k, st in enumerate(("PENDING_APPROVAL", "CONFIRMED", "REJECTED", "CANCELLED"), 1):
        book(r_appr, u(k), f"E2EGEN status {st}", at(k, 13), at(k, 14), st, f"status-{st.lower()}", "state-transition sample")
    # title at the 200-char limit (the 201 case is refused, see below)
    book(r_free, u(2), "E2EGEN " + "x" * 193, at(6, 9), at(6, 10), "CONFIRMED", "title-200", "200 chars: accepted")
    # randomized filler: non-overlapping 1h slots with Faker titles, to give lists/calendars some volume
    for d in range(7, 12):
        for h in sorted(rnd.sample(range(9, 17), 3)):
            book(r_free, u(rnd.randrange(len(general))), "E2EGEN " + fake.catch_phrase()[:100], at(d, h), at(d, h + 1),
                 "CONFIRMED", "filler", "random volume")

    # cases the system must refuse - API/E2E negative tests use these, nothing is inserted
    refused = [
        ("overlap-1-min", r_free, at(0, 9, 59), at(0, 10, 30), "409 overlap [Explicit EX-mrr-002]"),
        ("title-201", r_free, at(20, 9), at(20, 10), "validation error, title 201 chars [Inferred from 200 limit; confirm BR]"),
        ("end-not-after-start", r_free, at(20, 11), at(20, 11), "end_at > start_at violated"),
        ("room-under-maintenance", r_maint, at(20, 9), at(20, 10), "refused: UNDER_MAINTENANCE"),
        ("attendees-over-capacity", r_small, at(20, 9), at(20, 10), "warn only, still bookable (see booking.spec #15)"),
    ]
    for sc, room, s, e, note in refused:
        manifest.append(dict(scenario=sc, inserted=False, room=room["code"], start=s, end=e, expected=note))

    attendees = []
    for b in bookings:
        for au in rnd.sample(users, k=rnd.randint(1, 3)):
            attendees.append((b["id"], au["id"]))
    attendees = sorted(set(attendees))

    # ---- validation (checklist in T8) ----
    errs = []
    if any(not x["email"].endswith("@mrr.local") for x in users):
        errs.append("non @mrr.local email")
    if any(not b["title"].startswith("E2EGEN") for b in bookings):
        errs.append("title without E2EGEN prefix")
    if len({x["email"] for x in users}) != len(users):
        errs.append("duplicate email")
    by_room = {}
    for b in bookings:
        if b["status"] in BLOCKING:
            by_room.setdefault(b["room"]["code"], []).append((datetime.fromisoformat(b["start"]), datetime.fromisoformat(b["end"])))
    for code, iv in by_room.items():
        iv.sort()
        for (s1, e1), (s2, e2) in zip(iv, iv[1:]):
            if s2 < e1:
                errs.append(f"overlap in {code}: {s1}..{e1} vs {s2}")
    if errs:
        sys.exit("validation failed:\n" + "\n".join(errs))

    # ---- SQL ----
    L = ["BEGIN;",
         "-- cleanup of this generator's own rows only",
         "DELETE FROM booking_attendees WHERE booking_id IN (SELECT b.id FROM bookings b JOIN meeting_rooms r ON r.id=b.room_id WHERE r.code LIKE 'E2EGEN-%');",
         "DELETE FROM booking_audit_entries WHERE booking_id IN (SELECT b.id FROM bookings b JOIN meeting_rooms r ON r.id=b.room_id WHERE r.code LIKE 'E2EGEN-%');",
         "DELETE FROM bookings WHERE room_id IN (SELECT id FROM meeting_rooms WHERE code LIKE 'E2EGEN-%');",
         "DELETE FROM meeting_room_versions WHERE room_id IN (SELECT id FROM meeting_rooms WHERE code LIKE 'E2EGEN-%');",
         "DELETE FROM meeting_rooms WHERE code LIKE 'E2EGEN-%';",
         "DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE email ~ '^gen[0-9]{3}@mrr.local$');",
         ]
    for x in users:
        L.append(f"INSERT INTO users (id, email, full_name, role) VALUES ({q(x['id'])},{q(x['email'])},{q(x['full_name'])},{q(x['role'])}) "
                 "ON CONFLICT (email) DO UPDATE SET full_name=EXCLUDED.full_name, role=EXCLUDED.role;")
    # users may already exist with another id (ON CONFLICT) - resolve ids by email below
    for r in rooms:
        L.append(f"INSERT INTO meeting_rooms (id, code, current_version_id, status) VALUES ({q(r['id'])},{q(r['code'])},{q(r['vid'])},{q(r['status'])});")
        appr = "NULL" if r["approver"] is None else f"(SELECT id FROM users WHERE email={q(admin['email'])})"
        L.append(f"INSERT INTO meeting_room_versions (id, room_id, version_no, name, capacity, requires_approval, approver_id, created_by) "
                 f"VALUES ({q(r['vid'])},{q(r['id'])},1,{q(r['name'])},{r['cap']},{str(r['appr']).lower()},{appr},(SELECT id FROM users WHERE email={q(admin['email'])}));")
    email_of = {x["id"]: x["email"] for x in users}
    uid_sql = lambda i: f"(SELECT id FROM users WHERE email={q(email_of[i])})"
    for b in bookings:
        L.append("INSERT INTO bookings (id, room_id, room_version_id, booked_by, title, start_at, end_at, status) VALUES "
                 f"({q(b['id'])},{q(b['room']['id'])},{q(b['room']['vid'])},{uid_sql(b['user']['id'])},{q(b['title'])},{q(b['start'])},{q(b['end'])},{q(b['status'])});")
    for bid, au in attendees:
        L.append(f"INSERT INTO booking_attendees (booking_id, user_id) VALUES ({q(bid)},{uid_sql(au)});")
    L.append("COMMIT;")

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "gen-data.sql").write_text("\n".join(L) + "\n", encoding="utf-8")
    (out / "gen-data.manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"seed {a.seed} · users {len(users)} · rooms {len(rooms)} · bookings {len(bookings)} · attendees {len(attendees)} · "
          f"refused-cases {len(refused)} · validation OK -> {out}")


if __name__ == "__main__":
    main()
