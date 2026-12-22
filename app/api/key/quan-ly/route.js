// Trang quản lý gọi vào đây. Mọi việc trừ đăng nhập đều cần phiên đã đăng nhập.
import { FREE, PLUGINS, TERMS, allow, change, cleanMachine, cleanName, cleanPhone, expired, ipOf, json, passwordOk, plusDays, readAll, ready, sessionCookie, signedIn, today } from '@/lib/key-server';

import { BANKS, cleanBank } from '@/lib/don-hang';
import { cleanSub, publicKey, push, subscribe, unsubscribe } from '@/lib/key-push';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const list = (all) =>
  Object.entries(all).map(([machine, m]) => ({ machine, ...m, expired: m.status === 'ok' && expired(m) }));

const people = (all) => Object.entries(all).map(([phone, p]) => ({ phone, ...p }));

// không gửi mã băm của mã riêng ra ngoài
const orders = (all) => Object.entries(all).map(([code, { hash, ...o }]) => ({ code, ...o }));

const ACTIONS = {
  approve(m, { days }) {
    m.status = 'ok';
    m.until = days ? plusDays(today(), days) : '';
    m.approved = new Date().toISOString();
  },
  stop(m) {
    m.status = 'stopped';
    m.stopped = new Date().toISOString();
  },
  rename(m, { name }) {
    m.name = name;
  },
};

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  // Chỉ nhận JSON: trang lạ không gửi được kèm phiên của người quản lý
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json(415, { error: 'bad_request' });
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return json(400, { error: 'bad_request' });

  if (b.action === 'login') {
    if (!allow(`login|${ipOf(req)}`, 8, 6e5) || !allow('login', 60, 6e5)) return json(429, { error: 'limit' });
    if (!passwordOk(b.password)) return json(401, { error: 'password' });
    return json(200, { ok: true }, { 'Set-Cookie': sessionCookie(req) });
  }
  if (!signedIn(req)) return json(401, { error: 'login' });
  if (b.action === 'logout') return json(200, { ok: true }, { 'Set-Cookie': sessionCookie(req, true) });
  if (b.action === 'backup') return json(200, { at: new Date().toISOString(), may: await readAll(), nguoi: await readAll('nguoi'), don: await readAll('don'), nganHang: await readAll('ngan-hang') });
  if (b.action === 'list') return json(200, { list: list(await readAll()), people: people(await readAll('nguoi')), orders: orders(await readAll('don')), bank: await readAll('ngan-hang'), banks: BANKS });

  // Đơn mua: xác nhận đã nhận tiền, bỏ xác nhận, xóa đơn chưa trả, cho tải lại, cho đổi máy
  if (['paid', 'unpaid', 'drop', 'again', 'move'].includes(b.action)) {
    const code = String(b.code ?? '');
    const all = await change((x) => {
      const o = Object.hasOwn(x, code) ? x[code] : null;
      if (o && b.action === 'paid') o.paid ??= new Date().toISOString();
      if (o && b.action === 'unpaid') delete o.paid;
      if (o && b.action === 'again') delete o.down;
      if (o && b.action === 'move') { delete o.machine; delete o.active; delete o.down; }
      if (o && b.action === 'drop' && !o.paid) delete x[code];
      return x;
    }, 'don');
    return json(200, { orders: orders(all) });
  }
  if (b.action === 'bank') {
    const bank = cleanBank(b);
    if (!bank) return json(400, { error: 'bank' });
    await change((x) => { Object.assign(x, bank); }, 'ngan-hang');
    return json(200, { bank });
  }

  if (b.action === 'push-key') return json(200, { key: await publicKey() });
  if (b.action === 'push-on') {
    const sub = cleanSub(b.sub);
    if (!sub) return json(400, { error: 'bad_request' });
    await subscribe(sub);
    if (b.quiet) return json(200, { sent: 0 });
    return json(200, { sent: await push('Đã bật thông báo', 'Khi có người tải plugin hoặc xin key, máy này sẽ báo.', sub.endpoint) });
  }
  if (b.action === 'push-off') {
    await unsubscribe(String(b.endpoint ?? ''));
    return json(200, { ok: true });
  }

  if (b.action === 'forget') {
    const phone = cleanPhone(b.phone);
    if (!phone) return json(400, { error: 'bad_request' });
    return json(200, { people: people(await change((all) => { delete all[phone]; return all; }, 'nguoi')) });
  }

  // Thêm máy bằng tay: dành cho máy chưa gửi được yêu cầu (mạng chặn). Ghi như máy đã được duyệt.
  if (b.action === 'add') {
    const plain = cleanMachine(b.machine);
    if (b.plugin && (Object.hasOwn(FREE, String(b.plugin)) || !Object.hasOwn(PLUGINS, String(b.plugin)))) return json(400, { error: 'bad_request' }); // plugin miễn phí không cấp key
    const kind = b.plugin && Object.hasOwn(PLUGINS, String(b.plugin)) ? `${b.plugin}:` : '';
    const name = cleanName(b.name);
    const phone = b.phone ? cleanPhone(b.phone) : '';
    if (!plain || plain.includes(':') || !name || !TERMS.includes(b.days)) return json(400, { error: 'bad_request' });
    if (phone === null) return json(400, { error: 'no_phone' });
    const key = kind + plain;
    return json(200, {
      list: list(await change((all) => {
        const now = new Date().toISOString();
        all[key] = { ...all[key], name, phone, status: 'ok', until: b.days ? plusDays(today(), b.days) : '', approved: now, asked: all[key]?.asked ?? now, manual: true };
        return all;
      })),
    });
  }

  const act = Object.hasOwn(ACTIONS, b.action) ? ACTIONS[b.action] : null;
  const machines = Array.isArray(b.machines) ? b.machines.slice(0, 500).map(cleanMachine).filter(Boolean) : [];
  if (!act || !machines.length) return json(400, { error: 'bad_request' });
  if (b.action === 'approve' && !TERMS.includes(b.days)) return json(400, { error: 'bad_request' });
  const name = cleanName(b.name);
  if (b.action === 'rename' && (!name || machines.length !== 1)) return json(400, { error: 'bad_request' });

  return json(200, {
    list: list(await change((all) => {
      for (const k of machines) if (all[k]) act(all[k], { days: b.days, name });
      return all;
    })),
  });
}
