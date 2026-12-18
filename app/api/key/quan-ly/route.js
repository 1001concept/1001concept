// Trang quản lý gọi vào đây. Mọi việc trừ đăng nhập đều cần phiên đã đăng nhập.
import { TERMS, allow, change, cleanMachine, cleanName, cleanPhone, expired, ipOf, json, passwordOk, plusDays, readAll, ready, sessionCookie, signedIn, today } from '@/lib/key-server';

import { cleanSub, publicKey, push, subscribe, unsubscribe } from '@/lib/key-push';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const list = (all) =>
  Object.entries(all).map(([machine, m]) => ({ machine, ...m, expired: m.status === 'ok' && expired(m) }));

const people = (all) => Object.entries(all).map(([phone, p]) => ({ phone, ...p }));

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
  if (b.action === 'backup') return json(200, { at: new Date().toISOString(), may: await readAll(), nguoi: await readAll('nguoi') });
  if (b.action === 'list') return json(200, { list: list(await readAll()), people: people(await readAll('nguoi')) });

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
