// Đếm người xem trang plugin theo ngày. Không lưu tên, số điện thoại, địa chỉ mạng hay thiết bị: chỉ cộng một vào con số của ngày đó.
import { cleanSource, countView, isPage } from '@/lib/phieu';
import { allow, change, ipOf, json, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let b = null;
  try { if (raw.length < 300) b = JSON.parse(raw); } catch {}
  if (!isPage(b?.id)) return json(400, { error: 'bad_request' });
  if (!allow(`xem|${ipOf(req)}`, 60, 36e5) || !allow('xem', 3000, 36e5)) return json(429, { error: 'limit' });
  await change((all) => countView(all, b.id, cleanSource(b.nguon)), 'xem');
  return json(200, { ok: true });
}
