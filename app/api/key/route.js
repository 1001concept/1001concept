// Plugin gọi vào đây: "xin" gửi yêu cầu, "hoi" lấy trạng thái và key mới.
import { PLUGINS, allow, askFor, change, cleanMachine, cleanName, cleanPhone, expired, ipOf, isFree, json, leaseKey, letIn, needsLetIn, readAll, ready } from '@/lib/key-server';

import { notify } from '@/lib/key-notify';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let body;
  try {
    body = raw.length < 2000 ? JSON.parse(raw) : null;
  } catch {
    body = null;
  }
  const plain = cleanMachine(body?.machine);
  const machine = plain && !plain.includes(':') && Object.hasOwn(PLUGINS, String(body?.plugin)) ? `${body.plugin}:${plain}` : plain;
  if (!machine || !['ask', 'check'].includes(body.action)) return json(400, { error: 'bad_request' });

  const ip = ipOf(req);
  let m;
  if (body.action === 'ask') {
    const name = cleanName(body.name);
    if (!name) return json(400, { error: 'no_name' });
    const phone = cleanPhone(body.phone);
    if (!phone) return json(400, { error: 'no_phone' });
    if (!allow(`ask|${ip}`, 150, 36e5)) return json(429, { error: 'limit' });
    m = await change((all) => {
      const asked = askFor(all, machine, name, phone);
      return asked && isFree(machine) ? letIn(all, machine) : asked;
    });
    if (!m) return json(429, { error: 'full' });
    if (m.fresh) notify(machine.includes(':') ? `ask-${machine.split(':')[0]}` : 'ask', name);
  } else {
    if (!allow(`check|${ip}`, 3000, 6e5)) return json(429, { error: 'limit' });
    m = (await readAll())[machine];
    if (!m) return json(200, { status: 'none' });
    if (isFree(machine) && needsLetIn(m)) m = (await change((all) => letIn(all, machine))) ?? m;
  }

  if (m.status !== 'ok') return json(200, { status: m.status });
  if (expired(m)) return json(200, { status: 'expired' });
  if (!m.seen || Date.now() - Date.parse(m.seen) > 36e5) {
    const version = String(body.version ?? '').replace(/[^\d.]/g, '').slice(0, 12);
    await change((all) => { if (all[machine]) Object.assign(all[machine], { seen: new Date().toISOString(), version }); });
  }
  return json(200, { status: 'ok', key: leaseKey(machine, m), until: m.until });
}
