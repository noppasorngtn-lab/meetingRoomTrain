import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

const BOOKING = '77777777-7777-4777-8777-777777777777';
const GET = `/bookings/${BOOKING}`;
const ADMIN_EDIT = `/bookings/${BOOKING}/admin-edit`;
const ADMIN_CANCEL = `/bookings/${BOOKING}/admin-cancel`;
const EDITED = 'บันทึกการแก้ไขสำเร็จ';
const CANCELLED = 'ยกเลิกการจองสำเร็จ';
const URGENT = 'ห้องต้องใช้จัดงานด่วน';

type Reply = { status: number; body?: unknown };
type Call = { method: string; url: string; body?: unknown };

let booking: Record<string, unknown>;
let replies: Record<string, Reply | (() => Reply | Promise<Reply>)>;
let calls: Call[];

beforeEach(() => {
  // AC-mrr-028 · AC-mrr-053 — U1's booking of room A 18/10 10:00–11:00, and it is 10:30.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-18T10:30:00+07:00'));
  booking = {
    id: BOOKING, roomId: 'r1', roomName: 'ห้อง A', startAt: '2026-10-18T03:00:00.000Z', endAt: '2026-10-18T04:00:00.000Z',
    title: 'ประชุมทีม', status: 'CONFIRMED', bookedBy: { id: 'u1', fullName: 'U1' }, attendees: [], equipment: [],
  };
  replies = {};
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    let r: Reply = { status: 500 };
    if (url === GET && method === 'GET') r = { status: 200, body: booking };
    // The page reads the booking's trail too (FE-mrr-012); it is FE-mrr-012's to show.
    if (url === `${GET}/audit` && method === 'GET') r = { status: 200, body: [] };
    // Who is signed in, as API-035 answers (FE-mrr-038): a Room Administrator, so the commands show.
    if (url === '/auth/me' && method === 'GET') r = { status: 200, body: { fullName: 'RA1', role: 'ROOM_ADMINISTRATOR' } };
    const asked = replies[`${method} ${url}`];
    if (asked) r = typeof asked === 'function' ? await asked() : asked;
    return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const open = () =>
  render(
    <MemoryRouter initialEntries={[`/UI-mrr-010?booking=${BOOKING}`]}>
      <AppRoutes />
    </MemoryRouter>,
  );

const loaded = () => screen.findByTestId('ui-mrr-010-ent-007-title');
const type = (value: string) => fireEvent.change(screen.getByTestId('ui-mrr-010-ent-010-reason'), { target: { value } });
const posts = () => calls.filter((c) => c.method === 'POST');
const trailReads = () => calls.filter((c) => c.method === 'GET' && c.url === `${GET}/audit`).length;

describe('FE-mrr-009 edit or cancel on behalf of the booker (UI-mrr-010)', () => {
  it('while the meeting is under way the title opens and แก้แทนผู้จอง · ยกเลิกแทนผู้จอง are offered, in the zone\'s order', async () => {
    open();

    expect(await loaded()).toHaveValue('ประชุมทีม');
    const buttons = screen.getAllByRole('button').map((b) => b.textContent);
    expect(buttons.slice(buttons.indexOf('แก้แทนผู้จอง'))).toEqual(['แก้แทนผู้จอง', 'ยกเลิกแทนผู้จอง', 'กลับ']);
  });

  it('AC-mrr-028 · AC-mrr-053 ยกเลิกแทนผู้จอง with ห้องต้องใช้จัดงานด่วน posts API-015, says ยกเลิกการจองสำเร็จ and reads the trail again', async () => {
    replies[`POST ${ADMIN_CANCEL}`] = () => {
      booking = { ...booking, status: 'CANCELLED' };
      return { status: 200, body: { message: CANCELLED } };
    };
    open();
    await loaded();
    await waitFor(() => expect(trailReads()).toBe(1));
    type(URGENT);

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(CANCELLED));
    expect(posts()).toEqual([{ method: 'POST', url: ADMIN_CANCEL, body: { reason: URGENT } }]);
    expect(await screen.findByText('ยกเลิกแล้ว')).toHaveAttribute('data-testid', 'ui-mrr-010-ent-007-status');
    await waitFor(() => expect(trailReads()).toBe(2));
    // A cancelled booking holds no room: nothing more is done for the booker.
    expect(screen.queryByTestId('ui-mrr-010-cancel-on-behalf')).not.toBeInTheDocument();
    expect(screen.getByTestId('ui-mrr-010-ent-010-reason')).toHaveValue('');
  });

  it('AC-mrr-029 · AC-mrr-055 an empty reason — กรุณาระบุเหตุผล at the field, nothing is sent and the trail is not read again', async () => {
    open();
    await loaded();
    await waitFor(() => expect(trailReads()).toBe(1));
    type('   ');

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    expect(await screen.findByText('กรุณาระบุเหตุผล')).toHaveAttribute('id', 'ui-mrr-010-ent-010-reason-error');
    expect(screen.getByTestId('ui-mrr-010-ent-010-reason')).toHaveAttribute('aria-invalid', 'true');
    expect(posts()).toEqual([]);
    expect(screen.getByTestId('ui-mrr-010-ent-007-status')).toHaveTextContent('จองสำเร็จ (ห้องไม่ต้องอนุมัติ)');
    expect(trailReads()).toBe(1);
  });

  it('AC-mrr-042 at 10:59 RA1 retitles ประชุมวางแผน with ผู้จองพิมพ์หัวข้อผิด — changed at once, no request, บันทึกการแก้ไขสำเร็จ', async () => {
    vi.setSystemTime(new Date('2026-10-18T10:59:00+07:00'));
    replies[`POST ${ADMIN_EDIT}`] = () => {
      booking = { ...booking, title: 'ประชุมวางแผน' };
      return { status: 200, body: { message: EDITED } };
    };
    open();
    await loaded();
    fireEvent.change(screen.getByTestId('ui-mrr-010-ent-007-title'), { target: { value: 'ประชุมวางแผน' } });
    type('ผู้จองพิมพ์หัวข้อผิด');

    fireEvent.click(screen.getByTestId('ui-mrr-010-edit-on-behalf'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(EDITED));
    expect(posts()).toEqual([{ method: 'POST', url: ADMIN_EDIT, body: { title: 'ประชุมวางแผน', reason: 'ผู้จองพิมพ์หัวข้อผิด' } }]);
    await waitFor(() => expect(screen.getByTestId('ui-mrr-010-ent-007-title')).toHaveValue('ประชุมวางแผน'));
    expect(screen.queryByText('การประชุมจบแล้ว — การแก้ไขจะเป็นคำขอให้ผู้ดูแลห้องคนอื่นอนุมัติ')).not.toBeInTheDocument();
  });

  // GAP-mrr-026 · EX-mrr-117 / EX-mrr-122 on this page, the meeting under way at 10:30. The mail to U1 U2 U3
  // and the EDIT_ON_BEHALF entry are the api's (FE-mrr-017 · FE-mrr-030); the trail row is FE-mrr-012's.
  it('AC-mrr-120 10:30 RA cancels for U1 with ห้องต้องใช้จัดงานด่วน — sent as typed, ยกเลิกการจองสำเร็จ, the booking shows ยกเลิกแล้ว', async () => {
    replies[`POST ${ADMIN_CANCEL}`] = () => {
      booking = { ...booking, status: 'CANCELLED' };
      return { status: 200, body: { message: CANCELLED } };
    };
    open();
    await loaded();
    type(URGENT);

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(CANCELLED));
    expect(posts()).toEqual([{ method: 'POST', url: ADMIN_CANCEL, body: { reason: URGENT } }]);
    expect(await screen.findByText('ยกเลิกแล้ว')).toHaveAttribute('data-testid', 'ui-mrr-010-ent-007-status');
  });

  it('AC-mrr-125 10:30 RA1 retitles ประชุมวางแผน for U1 with ผู้จองพิมพ์หัวข้อผิด — sent as typed, บันทึกการแก้ไขสำเร็จ, the title shows ประชุมวางแผน', async () => {
    replies[`POST ${ADMIN_EDIT}`] = () => {
      booking = { ...booking, title: 'ประชุมวางแผน' };
      return { status: 200, body: { message: EDITED } };
    };
    open();
    await loaded();
    fireEvent.change(screen.getByTestId('ui-mrr-010-ent-007-title'), { target: { value: 'ประชุมวางแผน' } });
    type('ผู้จองพิมพ์หัวข้อผิด');

    fireEvent.click(screen.getByTestId('ui-mrr-010-edit-on-behalf'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(EDITED));
    expect(posts()).toEqual([{ method: 'POST', url: ADMIN_EDIT, body: { title: 'ประชุมวางแผน', reason: 'ผู้จองพิมพ์หัวข้อผิด' } }]);
    await waitFor(() => expect(screen.getByTestId('ui-mrr-010-ent-007-title')).toHaveValue('ประชุมวางแผน'));
  });

  it('UC-mrr-009 an edit with no reason — กรุณาระบุเหตุผล and nothing is sent', async () => {
    open();
    await loaded();
    fireEvent.change(screen.getByTestId('ui-mrr-010-ent-007-title'), { target: { value: 'ประชุมวางแผน' } });

    fireEvent.click(screen.getByTestId('ui-mrr-010-edit-on-behalf'));

    expect(await screen.findByText('กรุณาระบุเหตุผล')).toBeInTheDocument();
    expect(posts()).toEqual([]);
  });

  // The page's half of AC-mrr-137: nobody being left to mail is the api's affair (FE-mrr-030), and the page reads it as any cancel.
  it('AC-mrr-137 the booker and the attendee both inactive — ยกเลิกแทนผู้จอง says ยกเลิกการจองสำเร็จ and the booking shows ยกเลิกแล้ว', async () => {
    booking = { ...booking, attendees: [{ id: 'u2', fullName: 'ผู้ใช้ที่ไม่ active' }] };
    replies[`POST ${ADMIN_CANCEL}`] = () => {
      booking = { ...booking, status: 'CANCELLED' };
      return { status: 200, body: { message: CANCELLED } };
    };
    open();
    await loaded();
    type(URGENT);

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(CANCELLED));
    expect(await screen.findByText('ยกเลิกแล้ว')).toHaveAttribute('data-testid', 'ui-mrr-010-ent-007-status');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('AC-mrr-145 error state — the mail did not go: the api\'s words, the booking stays, the reason kept to press again', async () => {
    replies[`POST ${ADMIN_CANCEL}`] = { status: 503, body: { message: 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง' } };
    open();
    await loaded();
    type(URGENT);

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    expect(await screen.findByRole('alert')).toHaveTextContent('ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง');
    expect(screen.getByTestId('ui-mrr-010-ent-007-status')).toHaveTextContent('จองสำเร็จ (ห้องไม่ต้องอนุมัติ)');
    expect(screen.getByTestId('ui-mrr-010-ent-010-reason')).toHaveValue(URGENT);
  });

  it('error state — the meeting ended while the page was open: the api refuses and says why', async () => {
    replies[`POST ${ADMIN_CANCEL}`] = { status: 409, body: { message: 'การประชุมจบแล้ว ยกเลิกไม่ได้' } };
    open();
    await loaded();
    type(URGENT);
    vi.setSystemTime(new Date('2026-10-18T11:00:00+07:00'));

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    expect(await screen.findByRole('alert')).toHaveTextContent('การประชุมจบแล้ว ยกเลิกไม่ได้');
  });

  it('loading state — the command buttons are disabled while saving', async () => {
    let release!: (r: Reply) => void;
    replies[`POST ${ADMIN_CANCEL}`] = () => new Promise<Reply>((r) => (release = r));
    open();
    await loaded();
    type(URGENT);

    fireEvent.click(screen.getByTestId('ui-mrr-010-cancel-on-behalf'));

    await waitFor(() => expect(screen.getByTestId('ui-mrr-010-cancel-on-behalf')).toBeDisabled());
    expect(screen.getByTestId('ui-mrr-010-edit-on-behalf')).toBeDisabled();
    release({ status: 200, body: { message: CANCELLED } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(CANCELLED));
  });

  it.each([
    ['before the start, 09:59 — the booker\'s own to change', '2026-10-18T09:59:00+07:00', 'CONFIRMED'],
    ['at the end, 11:00 — an edit becomes a request, nothing is cancelled', '2026-10-18T11:00:00+07:00', 'CONFIRMED'],
    ['a booking still waiting for approval holds no room', '2026-10-18T10:30:00+07:00', 'PENDING_APPROVAL'],
  ])('ACL-010 no ยกเลิกแทนผู้จอง %s', async (_what, now, status) => {
    vi.setSystemTime(new Date(now));
    booking = { ...booking, status };
    open();
    await loaded();

    expect(screen.queryByTestId('ui-mrr-010-cancel-on-behalf')).not.toBeInTheDocument();
  });

  it('ACL-010 the start itself counts — at 10:00 the booking can be cancelled for the booker', async () => {
    vi.setSystemTime(new Date('2026-10-18T10:00:00+07:00'));
    open();
    await loaded();

    expect(screen.getByTestId('ui-mrr-010-cancel-on-behalf')).toHaveTextContent('ยกเลิกแทนผู้จอง');
  });

  it('AC-mrr-086 a System Administrator at 10:30 sees the booking and its trail, but no reason, no แก้แทนผู้จอง and no ยกเลิกแทนผู้จอง — the booking stays', async () => {
    replies['GET /auth/me'] = { status: 200, body: { fullName: 'SA1', role: 'SYSTEM_ADMINISTRATOR' } };
    open();

    expect(await loaded()).toHaveTextContent('ประชุมทีม');
    await waitFor(() => expect(calls.some((c) => c.url === '/auth/me')).toBe(true));
    await waitFor(() => expect(screen.queryByTestId('ui-mrr-010-ent-010-reason')).not.toBeInTheDocument());
    expect(screen.queryByTestId('ui-mrr-010-edit-on-behalf')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ui-mrr-010-cancel-on-behalf')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /หัวข้อ/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('ui-mrr-010-back')).toBeInTheDocument();
    expect(trailReads()).toBeGreaterThan(0);
    expect(posts()).toHaveLength(0);
  });

  it('error state — API-035 fails: the page says so, offers no command, and โหลดใหม่ asks again', async () => {
    replies['GET /auth/me'] = { status: 500 };
    open();

    expect(await screen.findByRole('alert')).toHaveTextContent('โหลดการจองไม่สำเร็จ');
    expect(screen.queryByTestId('ui-mrr-010-cancel-on-behalf')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ui-mrr-010-ent-010-reason')).not.toBeInTheDocument();

    delete replies['GET /auth/me'];
    fireEvent.click(screen.getByRole('button', { name: 'โหลดใหม่' }));

    expect(await screen.findByTestId('ui-mrr-010-cancel-on-behalf')).toHaveTextContent('ยกเลิกแทนผู้จอง');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('someone whose session API-035 refuses is taken to sign-in', async () => {
    replies['GET /auth/me'] = { status: 401, body: { message: 'Unauthorized' } };
    open();

    expect(await screen.findByRole('heading', { level: 1, name: 'ขอรหัสเข้าสู่ระบบ' })).toBeInTheDocument();
  });
});

describe('ADR-028 the new end time on behalf of the booker (UI-mrr-010)', () => {
  const END = 'ui-mrr-010-ent-007-end-at';
  const MAILED = 'เปลี่ยนเวลาแล้ว ระบบจะส่ง Email แจ้งผู้จองและผู้เข้าร่วมทุกคน';
  const setEnd = (value: string) => fireEvent.change(screen.getByTestId(END), { target: { value } });
  const press = () => fireEvent.click(screen.getByTestId('ui-mrr-010-edit-on-behalf'));

  it('AC-mrr-141 10:30 the end opens as 18/10/2026 11:00 with its help; 11:30 with a reason is sent, attendees are not — บันทึกการแก้ไขสำเร็จ and the slot reads 10:00–11:30', async () => {
    replies[`POST ${ADMIN_EDIT}`] = () => {
      booking = { ...booking, endAt: '2026-10-18T04:30:00.000Z' };
      return { status: 200, body: { message: EDITED } };
    };
    open();
    expect(await screen.findByTestId(END)).toHaveValue('18/10/2026 11:00');
    expect(screen.getByText(MAILED)).toBeInTheDocument();
    setEnd('18/10/2026 11:30');
    type('ประชุมต่อเวลา');

    press();

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(EDITED));
    expect(posts()).toEqual([
      { method: 'POST', url: ADMIN_EDIT, body: { title: 'ประชุมทีม', reason: 'ประชุมต่อเวลา', endAt: '2026-10-18T11:30:00+07:00' } },
    ]);
    await waitFor(() => expect(screen.getByTestId('ui-mrr-010-ent-007-start-at')).toHaveTextContent('18/10 10:00–11:30'));
    await waitFor(() => expect(screen.getByTestId(END)).toHaveValue('18/10/2026 11:30'));
  });

  // screens.json says the mail words sit under the end-time field: they belong to it, to the eye and to a screen reader.
  it('the mail words are part of the end-time field and are read with it, also beside an error', async () => {
    open();
    const box = await screen.findByTestId(END);
    expect(box.closest('.field')).toContainElement(screen.getByText(MAILED));
    expect(box).toHaveAccessibleDescription(expect.stringContaining(MAILED));
    setEnd('');
    type('ประชุมต่อเวลา');

    press();

    await screen.findByText('กรุณาระบุเวลาสิ้นสุด');
    expect(box).toHaveAccessibleDescription(expect.stringContaining(MAILED));
    expect(box).toHaveAccessibleDescription(expect.stringContaining('กรุณาระบุเวลาสิ้นสุด'));
  });

  it('an end typed back to what it was is not sent', async () => {
    replies[`POST ${ADMIN_EDIT}`] = { status: 200, body: { message: EDITED } };
    open();
    await screen.findByTestId(END);
    setEnd('18/10/2026 11:30');
    setEnd('18/10/2026 11:00');
    type('ประชุมต่อเวลา');

    press();

    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(posts()[0].body).not.toHaveProperty('endAt');
  });

  it('an emptied end is asked for at the field and nothing is sent', async () => {
    open();
    await screen.findByTestId(END);
    setEnd('');
    type('ประชุมต่อเวลา');

    press();

    expect(await screen.findByText('กรุณาระบุเวลาสิ้นสุด')).toHaveAttribute('id', `${END}-error`);
    expect(posts()).toEqual([]);
  });

  it.each(['เวลาสิ้นสุดต้องหลังเวลาเริ่ม', 'เวลาสิ้นสุดต้องเป็นเวลาในอนาคต'])(
    'the api refuses the end — %s at the field, and what was typed stays', async (words) => {
      replies[`POST ${ADMIN_EDIT}`] = { status: 400, body: { message: words, field: 'end' } };
      open();
      await screen.findByTestId(END);
      setEnd('18/10/2026 10:15');
      type('ประชุมต่อเวลา');

      press();

      expect(await screen.findByText(words)).toHaveAttribute('id', `${END}-error`);
      expect(screen.getByTestId(END)).toHaveValue('18/10/2026 10:15');
    },
  );

  it.each(['ห้องนี้ไม่ว่างในช่วงเวลาที่เลือก กรุณาเลือกเวลาอื่น', 'ห้องนี้ปิดปรับปรุง ไม่สามารถจองได้'])(
    'the api answers %s — said on the page, the booking and what was typed stay', async (words) => {
      replies[`POST ${ADMIN_EDIT}`] = { status: 409, body: { message: words } };
      open();
      await screen.findByTestId(END);
      setEnd('18/10/2026 11:30');
      type('ประชุมต่อเวลา');

      press();

      expect(await screen.findByRole('alert')).toHaveTextContent(words);
      expect(screen.getByTestId(END)).toHaveValue('18/10/2026 11:30');
      expect(screen.getByTestId('ui-mrr-010-ent-007-start-at')).toHaveTextContent('18/10 10:00–11:00');
    },
  );

  it.each([
    ['before the start', '2026-10-18T09:59:00+07:00', 'ROOM_ADMINISTRATOR'],
    ['once the meeting has ended, when the edit is a request', '2026-10-18T11:00:00+07:00', 'ROOM_ADMINISTRATOR'],
    ['to a System Administrator', '2026-10-18T10:30:00+07:00', 'SYSTEM_ADMINISTRATOR'],
  ])('no end-time field %s', async (_what, now, role) => {
    vi.setSystemTime(new Date(now));
    replies['GET /auth/me'] = { status: 200, body: { fullName: 'X', role } };
    open();
    await loaded();
    await waitFor(() => expect(calls.some((c) => c.url === '/auth/me')).toBe(true));
    await screen.findByTestId('ui-mrr-010-back');

    expect(screen.queryByTestId(END)).not.toBeInTheDocument();
    expect(screen.queryByText(MAILED)).not.toBeInTheDocument();
  });
});
