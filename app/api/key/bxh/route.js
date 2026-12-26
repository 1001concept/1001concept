// Bảng xếp hạng trong plugin: "lay" xem bảng, "ghi" gửi số tầng (chỉ khi người dùng đã đặt tên tham gia), "roi" rút tên.
import { addScore, boardFor, cheated, cleanScore, leave, toAnnounce } from '@/lib/bxh';
import { notify } from '@/lib/key-notify';
import { allow, change, cleanMachine, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let b = null;
  try { if (raw.length < 6000) b = JSON.parse(raw); } catch {}
  const machine = cleanMachine(b?.machine);
  if (!machine || machine.includes(':')) return json(400, { error: 'bad_request' });
  if (!allow(`bxh|${ipOf(req)}`, 1500, 6e5)) return json(429, { error: 'limit' });
  if (cheated((await readAll())[machine])) return json(200, { ...boardFor(await readAll('bxh'), machine), loai: true });
  if (b.action === 'lay') return json(200, boardFor(await readAll('bxh'), machine));
  if (b.action !== 'ghi' && b.action !== 'roi') return json(400, { error: 'bad_request' });
  if (!allow(`bxh-ghi|${machine}`, 60, 36e5)) return json(429, { error: 'limit' });
  const s = b.action === 'ghi' ? cleanScore(b) : null;
  if (b.action === 'ghi' && !s) return json(400, { error: 'bad_request' });
  const r = await change((all) => {
    const tin = toAnnounce(all);
    if (s) addScore(all, machine, s); else leave(all, machine);
    return { tin, bang: boardFor(all, machine) };
  }, 'bxh');
  if (r.tin) notify('bxh', r.tin);
  return json(200, r.bang);
}
