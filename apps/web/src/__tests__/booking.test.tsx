import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

const ROOM = '11111111-1111-1111-1111-111111111111';
const U2 = { id: '22222222-2222-2222-2222-222222222222', fullName: 'U2', email: 'u2@example.test' };
const U3 = { id: '33333333-3333-3333-3333-333333333333', fullName: 'U3', email: 'u3@example.test' };
const PROJECTOR = { id: '44444444-4444-4444-4444-444444444444', name: 'โปรเจคเตอร์' };

type Reply = { status: number; body?: unknown };
type Call = { method: string; url: string; body?: unknown };

let room: Reply;
let bookingReply: Reply;
let calls: Call[];
let people: object[];

const roomA = (over: object = {}) => ({
  status: 200,
  body: { id: ROOM, name: 'ห้อง A', capacity: 10, requiresApproval: false, status: 'ACTIVE', ...over },
});

beforeEach(() => {
  room = roomA();
  bookingReply = { status: 201, body: { id: 'b1', status: 'CONFIRMED', message: 'จองห้องสำเร็จ' } };
  calls = [];
  people = [U2, U3];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const r: Reply =
      url === `/rooms/${ROOM}` ? room
      : url === '/facilities?active=true' ? { status: 200, body: [PROJECTOR] }
      : url.startsWith('/users?query=') ? { status: 200, body: people }
      : url === '/bookings' && method === 'POST' ? bookingReply
      : { status: 500 };
    return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  }));
});
afterEach(() => vi.unstubAllGlobals());

const open = (query = `room=${ROOM}&date=2026-10-17&start=10:00&end=11:00`) =>
  render(
    <MemoryRouter initialEntries={[`/UI-mrr-006?${query}`]}>
      <AppRoutes />
    </MemoryRouter>,
  );

const loaded = () => waitFor(() => expect(screen.getByTestId('ui-mrr-006-ent-007-room')).toHaveTextContent('ห้อง A'));

const type = (testid: string, value: string) => fireEvent.change(screen.getByTestId(testid), { target: { value } });

async function addAttendee(name: string) {
  type('ui-mrr-006-ent-008-user', name);
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`^${name} `) }));
}

const confirm = () => fireEvent.click(screen.getByTestId('ui-mrr-006-confirm'));
const posted = () => calls.filter((c) => c.method === 'POST');

describe('FE-mrr-003 booking form (UI-mrr-006)', () => {
  it('empty: opens with the room and the chosen time, every other field blank', async () => {
    open();
    await loaded();

    expect(screen.getByTestId('ui-mrr-006-ent-007-start-at')).toHaveValue('17/10/2026 10:00');
    expect(screen.getByTestId('ui-mrr-006-ent-007-end-at')).toHaveValue('17/10/2026 11:00');
    expect(screen.getByTestId('ui-mrr-006-ent-007-title')).toHaveValue('');
    expect(within(screen.getByTestId('ui-mrr-006-ent-009-facility')).getByRole('checkbox', { name: 'โปรเจคเตอร์' })).not.toBeChecked();
  });

  it('AC-mrr-019 sends the booking as the api expects, then shows จองห้องสำเร็จ on my bookings', async () => {
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');
    await addAttendee('U3');

    confirm();

    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('จองห้องสำเร็จ');
    expect(posted()).toEqual([{
      method: 'POST',
      url: '/bookings',
      body: {
        roomId: ROOM,
        startAt: '2026-10-17T10:00:00+07:00',
        endAt: '2026-10-17T11:00:00+07:00',
        title: 'ประชุมทีม',
        attendeeIds: [U2.id, U3.id],
        equipmentIds: [],
      },
    }]);
  });

  it('AC-mrr-005 equipment is optional, and what is ticked is sent', async () => {
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');
    fireEvent.click(screen.getByRole('checkbox', { name: 'โปรเจคเตอร์' }));

    confirm();

    await waitFor(() => expect(posted()).toHaveLength(1));
    expect((posted()[0].body as { equipmentIds: string[] }).equipmentIds).toEqual([PROJECTOR.id]);
  });

  it('AC-mrr-012 a room that needs approval shows the api\'s ส่งคำขอจองแล้ว รอการอนุมัติ', async () => {
    room = roomA({ requiresApproval: true });
    bookingReply = { status: 201, body: { id: 'b2', status: 'PENDING_APPROVAL', message: 'ส่งคำขอจองแล้ว รอการอนุมัติ' } };
    open();
    await loaded();
    expect(screen.getByText('ห้องนี้ต้องรออนุมัติก่อนใช้งาน')).toBeInTheDocument();
    type('ui-mrr-006-ent-007-title', 'ประชุมลูกค้า');
    await addAttendee('U2');

    confirm();

    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('ส่งคำขอจองแล้ว รอการอนุมัติ');
  });

  // GAP-mrr-026 · what the booking form shows for EX-mrr-113 / 114 / 119. Who is mailed is the api's
  // (FE-mrr-017 · FE-mrr-024); the form shows the api's answer and never the mail-failure message on success.
  it('AC-mrr-116 ห้อง A 13:00–14:00 with U2 — the page says จองห้องสำเร็จ and never ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง', async () => {
    open(`room=${ROOM}&date=2026-10-17&start=13:00&end=14:00`);
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');

    confirm();

    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('จองห้องสำเร็จ');
    expect(screen.queryByText('ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง')).toBeNull();
    expect(posted()[0].body).toMatchObject({ startAt: '2026-10-17T13:00:00+07:00', endAt: '2026-10-17T14:00:00+07:00', title: 'ประชุมทีม', attendeeIds: [U2.id] });
  });

  it('AC-mrr-117 ห้อง B needs approval — the page says it waits for approval, not จองห้องสำเร็จ', async () => {
    room = roomA({ name: 'ห้อง B', requiresApproval: true });
    bookingReply = { status: 201, body: { id: 'b2', status: 'PENDING_APPROVAL', message: 'ส่งคำขอจองแล้ว รอการอนุมัติ' } };
    open();
    await waitFor(() => expect(screen.getByTestId('ui-mrr-006-ent-007-room')).toHaveTextContent('ห้อง B'));
    type('ui-mrr-006-ent-007-title', 'ประชุมลูกค้า');
    await addAttendee('U2');

    confirm();

    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('ส่งคำขอจองแล้ว รอการอนุมัติ');
    expect(screen.getByRole('status')).not.toHaveTextContent('จองห้องสำเร็จ');
  });

  it('AC-mrr-122 three attendees and one piece of equipment — sent with that one item, and the page says จองห้องสำเร็จ', async () => {
    const U4 = { id: '55555555-5555-5555-5555-555555555555', fullName: 'U4', email: 'u4@example.test' };
    people = [U2, U3, U4];
    open(`room=${ROOM}&date=2026-10-17&start=13:00&end=14:00`);
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');
    await addAttendee('U3');
    await addAttendee('U4');
    fireEvent.click(screen.getByRole('checkbox', { name: 'โปรเจคเตอร์' }));

    confirm();

    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('จองห้องสำเร็จ');
    expect(posted()[0].body).toMatchObject({ attendeeIds: [U2.id, U3.id, U4.id], equipmentIds: [PROJECTOR.id] });
  });

  // Overlap, the clock and who is mailed are the api's rules (jest). These cases show the page's half:
  // what it sends, what it refuses itself, and how it shows the api's answer.
  const filled = async () => {
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');
  };
  const onMyBookingsSaying = async (message: string) => {
    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(message);
  };

  it.each([
    ['AC-mrr-001 10:00–11:00, right after a booking', 'date=2026-10-17&start=10:00&end=11:00'],
    ['AC-mrr-004 09:00–10:00, where a cancelled booking was', 'date=2026-10-17&start=09:00&end=10:00'],
    ['AC-mrr-024 · AC-mrr-154 a start only minutes ahead', 'date=2026-10-17&start=10:01&end=11:00'],
  ])('page half of %s: the times go as chosen and the api\u2019s จองห้องสำเร็จ shows', async (_what, query) => {
    open(`room=${ROOM}&${query}`);
    await filled();

    confirm();

    await onMyBookingsSaying('จองห้องสำเร็จ');
    const { startAt, endAt } = posted()[0].body as { startAt: string; endAt: string };
    expect(`date=2026-10-17&start=${startAt.slice(11, 16)}&end=${endAt.slice(11, 16)}`).toBe(query);
  });

  it('AC-mrr-030 · AC-mrr-031 the form opened while the room needed no approval: the page shows what the api decided at confirm, ส่งคำขอจองแล้ว รอการอนุมัติ', async () => {
    bookingReply = { status: 201, body: { id: 'b2', status: 'PENDING_APPROVAL', message: 'ส่งคำขอจองแล้ว รอการอนุมัติ' } };
    open();
    await filled();
    expect(screen.queryByText('ห้องนี้ต้องรออนุมัติก่อนใช้งาน')).not.toBeInTheDocument();

    confirm();

    await onMyBookingsSaying('ส่งคำขอจองแล้ว รอการอนุมัติ');
  });

  it('AC-mrr-003 the time a waiting booking holds: ห้องนี้ไม่ว่างในช่วงเวลาที่เลือก, the form kept', async () => {
    const TAKEN = 'ห้องนี้ไม่ว่างในช่วงเวลาที่เลือก กรุณาเลือกเวลาอื่น';
    bookingReply = { status: 409, body: { message: TAKEN } };
    open(`room=${ROOM}&date=2026-10-17&start=09:30&end=10:30`);
    await filled();

    confirm();

    expect(await screen.findByRole('alert')).toHaveTextContent(TAKEN);
    expect(screen.getByTestId('ui-mrr-006-ent-007-title')).toHaveValue('ประชุมทีม');
    expect(screen.getByTestId('ui-mrr-006-ent-007-start-at')).toHaveValue('17/10/2026 09:30');
  });

  it.each([
    ['AC-mrr-152 the end before the start', '13:00'],
    ['AC-mrr-157 the end equal to the start', '14:00'],
  ])('%s: เวลาสิ้นสุดต้องหลังเวลาเริ่ม, nothing is sent', async (_what, end) => {
    open(`room=${ROOM}&date=2026-10-17&start=14:00&end=${end}`);
    await filled();

    confirm();

    expect(await screen.findByText('เวลาสิ้นสุดต้องหลังเวลาเริ่ม')).toBeInTheDocument();
    expect(posted()).toEqual([]);
  });

  it.each([
    ['AC-mrr-153 a start that is not in the future', 'startAt', 'เวลาเริ่มต้องเป็นเวลาในอนาคต'],
    ['AC-mrr-158 · AC-mrr-162 equipment the api will not take', 'equipmentIds', 'ไม่พบอุปกรณ์เสริมบางรายการ'],
  ])('%s: the api words show at the field and the form is kept', async (_what, field, message) => {
    bookingReply = { status: 400, body: { message, field } };
    open();
    await filled();

    confirm();

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('ui-mrr-006-ent-007-title')).toHaveValue('ประชุมทีม');
  });

  it('AC-mrr-169 the equipment field offers what the active list (API-002) answers, and asks for no other list', async () => {
    open();
    await loaded();

    const field = screen.getByTestId('ui-mrr-006-ent-009-facility');
    await within(field).findByRole('checkbox', { name: PROJECTOR.name });
    expect(within(field).getAllByRole('checkbox')).toHaveLength(1);
    expect(calls.filter((c) => c.url.startsWith('/facilities')).map((c) => c.url)).toEqual(['/facilities?active=true']);
  });

  it('AC-mrr-006 an empty title is refused on the form, and nothing is sent', async () => {
    open();
    await loaded();
    await addAttendee('U2');

    confirm();

    expect(await screen.findByText('กรุณาระบุหัวข้อการประชุม')).toBeInTheDocument();
    expect(screen.getByTestId('ui-mrr-006-ent-007-title')).toHaveAttribute('aria-invalid', 'true');
    expect(posted()).toEqual([]);
  });

  it('AC-mrr-007 no attendee is refused — the booker is not counted', async () => {
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');

    confirm();

    expect(await screen.findByText('กรุณาระบุผู้เข้าร่วมอย่างน้อย 1 คน')).toBeInTheDocument();
    expect(posted()).toEqual([]);
  });

  it('overflow: a title over 200 characters is refused', async () => {
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ก'.repeat(201));
    await addAttendee('U2');

    confirm();

    expect(await screen.findByText('หัวข้อการประชุมต้องไม่เกิน 200 ตัวอักษร')).toBeInTheDocument();
    expect(posted()).toEqual([]);
  });

  it('AC-mrr-032 overflow: more attendees than the room holds warns, and still books', async () => {
    room = roomA({ capacity: 1 });
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมใหญ่');
    await addAttendee('U2');
    expect(screen.queryByText('ผู้เข้าร่วมเกินความจุห้อง')).not.toBeInTheDocument();
    await addAttendee('U3');

    expect(screen.getByText('ผู้เข้าร่วมเกินความจุห้อง')).toBeInTheDocument();
    confirm();

    await waitFor(() => expect(posted()).toHaveLength(1));
  });

  it.each([
    ['AC-mrr-002 a slot already taken', 409, 'ห้องนี้ไม่ว่างในช่วงเวลาที่เลือก กรุณาเลือกเวลาอื่น'],
    ['AC-mrr-079 a room closed after the form opened', 409, 'ห้องนี้ปิดปรับปรุง ไม่สามารถจองได้'],
    ['AC-mrr-060 the mail not going out', 503, 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง'],
  ])('error: %s shows the api\'s message and keeps what was typed', async (_what, status, message) => {
    bookingReply = { status, body: { statusCode: status, message } };
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');

    confirm();

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByTestId('ui-mrr-006-ent-007-title')).toHaveValue('ประชุมทีม');
    expect(screen.getByRole('list', { name: 'ผู้เข้าร่วมที่เลือก' })).toHaveTextContent('U2');
    expect(screen.getByTestId('ui-mrr-006-confirm')).toBeEnabled();
  });

  it('error: a field the api refuses is marked on that field', async () => {
    bookingReply = { status: 400, body: { statusCode: 400, field: 'start', message: 'เวลาเริ่มต้องเป็นเวลาในอนาคต' } };
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');

    confirm();

    expect(await screen.findByText('เวลาเริ่มต้องเป็นเวลาในอนาคต')).toBeInTheDocument();
    expect(screen.getByTestId('ui-mrr-006-ent-007-start-at')).toHaveAttribute('aria-invalid', 'true');
  });

  it('AC-mrr-079 a room under maintenance says so and cannot be confirmed', async () => {
    room = roomA({ status: 'UNDER_MAINTENANCE' });
    open();
    await loaded();

    expect(screen.getByRole('alert')).toHaveTextContent('ห้องนี้ปิดปรับปรุง ไม่สามารถจองได้');
    expect(screen.getByTestId('ui-mrr-006-confirm')).toBeDisabled();
  });

  it('loading: confirm is disabled while the booking is saved and the mail sent', async () => {
    let answer!: (r: Response) => void;
    open();
    await loaded();
    type('ui-mrr-006-ent-007-title', 'ประชุมทีม');
    await addAttendee('U2');
    vi.mocked(fetch).mockImplementationOnce(() => new Promise<Response>((r) => { answer = r; }));

    confirm();

    await waitFor(() => expect(screen.getByTestId('ui-mrr-006-confirm')).toBeDisabled());
    answer(new Response(JSON.stringify({ id: 'b1', status: 'CONFIRMED', message: 'จองห้องสำเร็จ' }), { status: 201 }));
    expect(await screen.findByRole('heading', { level: 1, name: 'การจองของฉัน' })).toBeInTheDocument();
  });

  it('a room that does not exist says ไม่พบห้อง', async () => {
    room = { status: 404, body: { message: 'ไม่พบห้อง' } };
    open();

    expect(await screen.findByRole('alert')).toHaveTextContent('ไม่พบห้อง');
    expect(screen.getByTestId('ui-mrr-006-confirm')).toBeDisabled();
  });

  it('unauthorized: nobody signed in is taken to the sign-in page', async () => {
    room = { status: 401 };
    open();

    expect(await screen.findByRole('heading', { level: 1, name: 'ขอรหัสเข้าสู่ระบบ' })).toBeInTheDocument();
  });

  it('cancel-form: closes the form without sending, back to the room search', async () => {
    open();
    await loaded();

    fireEvent.click(screen.getByTestId('ui-mrr-006-cancel-form'));

    expect(await screen.findByRole('heading', { level: 1, name: 'ค้นหาห้องว่าง' })).toBeInTheDocument();
    expect(posted()).toEqual([]);
  });

  it('an attendee already picked is not offered again, and can be taken off', async () => {
    open();
    await loaded();
    await addAttendee('U2');

    type('ui-mrr-006-ent-008-user', 'U');
    expect(await screen.findByRole('button', { name: /^U3 / })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^U2 / })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'เอา U2 ออก' }));

    expect(screen.queryByRole('list', { name: 'ผู้เข้าร่วมที่เลือก' })).not.toBeInTheDocument();
  });
});
