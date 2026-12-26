// Trợ lý trong plugin gọi vào đây: "ghi" gửi câu chưa trả lời được, "lay" nhận câu trả lời.
import { addAsk, answersFor, cleanAsk, forNotice } from '@/lib/cau-hoi';
import { notify } from '@/lib/key-notify';
import { allow, change, cleanMachine, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let b = null;
  try {
    if (raw.length < 6000) b = JSON.parse(raw);
  } catch {}
  const machine = cleanMachine(b?.machine);
  if (!machine || machine.includes(':')) return json(400, { error: 'bad_request' });
  const ip = ipOf(req);

  if (b.action === 'lay') {
    if (!allow(`hoi-lay|${ip}`, 1500, 6e5)) return json(429, { error: 'limit' });
    return json(200, answersFor(await readAll('cau-hoi'), machine));
  }
  if (b.action !== 'ghi') return json(400, { error: 'bad_request' });
  const a = cleanAsk(b);
  if (!a) return json(400, { error: 'bad_request' });
  if (!allow(`hoi|${machine}`, 20, 864e5) || !allow(`hoi-ip|${ip}`, 100, 36e5)) return json(429, { error: 'limit' });
  const done = await change((all) => addAsk(all, machine, a), 'cau-hoi');
  if (!done) return json(429, { error: 'full' });
  if (done.fresh) notify('hoi', `${(await readAll())[machine]?.name || `Máy ${machine}`}: ${forNotice(a.q)}`);
  return json(200, { ok: true });
}
