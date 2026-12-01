import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

const BOOKING = '77777777-7777-4777-8777-777777777777';
const GET = `/bookings/${BOOKING}`;
const ADMIN_EDIT = `/bookings/${BOOKING}/admin-edit`;
const OPTIONS = '/facilities?active=true';
const PROJECTOR = { id: 'p', name: 'โปรเจกเตอร์' }; // taken out of use after the booking: API-002 no longer lists it
const MIC = { id: 'm', name: 'ไมโครโฟน' };
const REASON = 'บันทึกอุปกรณ์ที่ใช้จริง';
const LOADING = 'กำลังโหลดอุปกรณ์เสริม…';
const FAILED = 'โหลดอุปกรณ์เสริมไม่สำเร็จ แสดงเฉพาะรายการเดิมของการจอง';
const NONE = 'ไม่มีอุปกรณ์เสริมให้เลือก';

type Reply = { status: number; body?: unknown };
type Call = { method: string; url: string; body?: unknown };

let booking: Record<string, unknown>;
let replies: Record<string, Reply | (() => Reply | Promise<Reply>)>;
let calls: Call[];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-18T10:30:00+07:00'));
  booking = {
    id: BOOKING, roomId: 'r1', roomName: 'ห้อง A', startAt: '2026-10-18T03:00:00.000Z', endAt: '2026-10-18T04:00:00.000Z',
    title: 'ประชุมทีม', status: 'CONFIRMED', bookedBy: { id: 'u1', fullName: 'U1' }, attendees: [], equipment: [PROJECTOR],
  };
  replies = { [`GET ${OPTIONS}`]: { status: 200, body: [MIC] } };
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    let r: Reply = { status: 500 };
    if (url === GET && method === 'GET') r = { status: 200, body: booking };
    if (url === `${GET}/audit` && method === 'GET') r = { status: 200, body: [] };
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

const field = () => screen.findByTestId('ui-mrr-010-ent-009-facility');
const tick = async (name: string) => fireEvent.click(await screen.findByRole('checkbox', { name }));
const ticked = (name: string) => screen.getByRole('checkbox', { name });
const reason = () => fireEvent.change(screen.getByTestId('ui-mrr-010-ent-010-reason'), { target: { value: REASON } });
const save = () => fireEvent.click(screen.getByTestId('ui-mrr-010-edit-on-behalf'));
const posts = () => calls.filter((c) => c.method === 'POST');

describe('ADR-027 equipment on behalf of the booker (UI-mrr-010)', () => {
  it('AC-mrr-177 at 10:30 the retired โปรเจกเตอร์ shows ticked; adding ไมโครโฟน sends both with the reason — บันทึกการแก้ไขสำเร็จ', async () => {
    replies[`POST ${ADMIN_EDIT}`] = () => {
      booking = { ...booking, equipment: [PROJECTOR, MIC] };
      return { status: 200, body: { message: 'บันทึกการแก้ไขสำเร็จ' } };
    };
    open();
    await tick(MIC.name);
    expect(ticked(PROJECTOR.name)).toBeChecked();
    reason();

    save();

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('บันทึกการแก้ไขสำเร็จ'));
    expect(posts()).toEqual([
      { method: 'POST', url: ADMIN_EDIT, body: { title: 'ประชุมทีม', reason: REASON, equipmentIds: [PROJECTOR.id, MIC.id] } },
    ]);
    await waitFor(() => expect(ticked(MIC.name)).toBeChecked());
  });

  it('AC-mrr-164 after the end the same edit is sent as a request — ส่งคำขอแก้ไขแล้ว, and the booking still holds โปรเจกเตอร์ alone', async () => {
    vi.setSystemTime(new Date('2026-10-18T11:30:00+07:00'));
    replies[`POST ${ADMIN_EDIT}`] = { status: 200, body: { message: 'ส่งคำขอแก้ไขแล้ว รอผู้ดูแลห้องคนอื่นอนุมัติ' } };
    open();
    await tick(MIC.name);
    reason();

    save();

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('ส่งคำขอแก้ไขแล้ว รอผู้ดูแลห้องคนอื่นอนุมัติ'));
    expect(posts()[0].body).toMatchObject({ equipmentIds: [PROJECTOR.id, MIC.id], reason: REASON });
    await waitFor(() => expect(ticked(MIC.name)).not.toBeChecked());
    expect(ticked(PROJECTOR.name)).toBeChecked();
  });

  it('taking the retired one off sends the shorter list, and once saved it is not offered again (AC-mrr-178)', async () => {
    replies[`POST ${ADMIN_EDIT}`] = () => {
      booking = { ...booking, equipment: [] };
      return { status: 200, body: { message: 'บันทึกการแก้ไขสำเร็จ' } };
    };
    open();
    await tick(PROJECTOR.name);
    reason();

    save();

    await waitFor(() => expect(screen.queryByRole('checkbox', { name: PROJECTOR.name })).not.toBeInTheDocument());
    expect(posts()[0].body).toMatchObject({ equipmentIds: [] });
  });

  it('the api refuses an added item that is no longer in use — its words, and what was ticked stays', async () => {
    replies[`POST ${ADMIN_EDIT}`] = { status: 400, body: { message: 'ไม่พบอุปกรณ์เสริมบางรายการ', field: 'equipmentIds' } };
    open();
    await tick(MIC.name);
    reason();

    save();

    expect(await screen.findByRole('alert')).toHaveTextContent('ไม่พบอุปกรณ์เสริมบางรายการ');
    expect(ticked(MIC.name)).toBeChecked();
  });

  it('equipment ticked and unticked again is not sent', async () => {
    replies[`POST ${ADMIN_EDIT}`] = { status: 200, body: { message: 'บันทึกการแก้ไขสำเร็จ' } };
    open();
    await tick(MIC.name);
    await tick(MIC.name);
    reason();

    save();

    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(posts()[0].body).not.toHaveProperty('equipmentIds');
  });

  it('loading state — กำลังโหลดอุปกรณ์เสริม… while the options are read', async () => {
    replies[`GET ${OPTIONS}`] = () => new Promise<Reply>(() => undefined);
    open();

    expect(within(await field()).getByText(LOADING)).toBeInTheDocument();
    expect(within(await field()).queryByText(NONE)).not.toBeInTheDocument();
  });

  it('error state — the options cannot be read: says so, shows the booking\'s own items only, offers no reload', async () => {
    replies[`GET ${OPTIONS}`] = { status: 500 };
    open();

    const box = await field();
    expect(await within(box).findByText(FAILED)).toBeInTheDocument();
    expect(within(box).getAllByRole('checkbox')).toEqual([ticked(PROJECTOR.name)]);
    expect(within(box).queryByRole('button')).not.toBeInTheDocument();
    expect(within(box).queryByText(NONE)).not.toBeInTheDocument();
  });

  it('empty state — no option and nothing on the booking: ไม่มีอุปกรณ์เสริมให้เลือก', async () => {
    booking = { ...booking, equipment: [] };
    replies[`GET ${OPTIONS}`] = { status: 200, body: [] };
    open();

    expect(await within(await field()).findByText(NONE)).toBeInTheDocument();
  });

  it.each([
    ['before the start, when the title is not open either', '2026-10-18T09:59:00+07:00', 'ROOM_ADMINISTRATOR'],
    ['to a System Administrator', '2026-10-18T10:30:00+07:00', 'SYSTEM_ADMINISTRATOR'],
  ])('no equipment field %s, and no options are asked for', async (_what, now, role) => {
    vi.setSystemTime(new Date(now));
    replies['GET /auth/me'] = { status: 200, body: { fullName: 'X', role } };
    open();
    await screen.findByTestId('ui-mrr-010-ent-007-title');
    await waitFor(() => expect(calls.some((c) => c.url === '/auth/me')).toBe(true));
    await screen.findByTestId('ui-mrr-010-back');

    expect(screen.queryByTestId('ui-mrr-010-ent-009-facility')).not.toBeInTheDocument();
    expect(calls.some((c) => c.url === OPTIONS)).toBe(false);
  });
});
