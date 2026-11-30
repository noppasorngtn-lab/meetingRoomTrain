import { expect, type APIRequestContext } from '@playwright/test';

/**
 * The full subject of a booking mail, written from BR-mrr-007@v3 `[จองห้องประชุม] <เหตุการณ์>: <หัวข้อ> · <ห้อง> <วัน> <เวลา>`
 * in the shape its examples spell it (`… · ห้อง A 17/10 10:00–11:00`). On purpose it does not share the api's
 * formatting: day and time are cut from the Bangkok wall-clock strings the test itself sent
 * (`YYYY-MM-DDTHH:MM…`, +07:00 or no offset — not a UTC `Z` instant).
 * The room's name is read from the api: it is the case's input, not what is under test.
 * Call it after `book()`, which moves `slot` when the room is taken.
 */
export async function fullSubject(
  api: APIRequestContext,
  event: string,
  title: string,
  roomId: string,
  slot: { startAt: string; endAt: string },
): Promise<string> {
  for (const iso of [slot.startAt, slot.endAt]) expect(iso, 'needs a Bangkok wall-clock time').toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d(?!.*Z)/);
  const res = await api.get(`/rooms/${roomId}`);
  expect(res.status(), `GET /rooms/${roomId}`).toBe(200);
  const { name } = (await res.json()) as { name: string };
  expect(name, 'room name').toBeTruthy();
  const day = `${slot.startAt.slice(8, 10)}/${slot.startAt.slice(5, 7)}`;
  return `[จองห้องประชุม] ${event}: ${title} · ${name} ${day} ${slot.startAt.slice(11, 16)}–${slot.endAt.slice(11, 16)}`;
}
