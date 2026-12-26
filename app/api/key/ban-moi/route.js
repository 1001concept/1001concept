// Plugin tự cập nhật (1001SMARTLED và các plugin bán sau này; 1001 AI Render dùng đường cap-nhat riêng).
// 'check': bản mới nhất là bản nào. 'get': tải bản đó, plugin bán thì đơn phải đã thanh toán và gắn với đúng máy này.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PAID } from '@/lib/don-hang';
import { downloadReady, newest } from '@/lib/key-download';
import { FREE, allow, cleanMachine, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready() || !downloadReady()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let b = null;
  try { if (raw.length < 500) b = JSON.parse(raw); } catch {}
  const plugin = String(b?.plugin ?? '');
  if (!Object.hasOwn(PAID, plugin) && !Object.hasOwn(FREE, plugin)) return json(400, { error: 'bad_request' });
  if (!allow(`ban-moi|${ipOf(req)}`, 600, 36e5)) return json(429, { error: 'limit' });

  if (b.action === 'get' && Object.hasOwn(PAID, plugin)) {
    const machine = cleanMachine(b.machine);
    const all = await readAll('don');
    const o = Object.hasOwn(all, String(b.code)) ? all[b.code] : null;
    if (!machine || !o?.paid || o.plugin !== plugin || o.machine !== machine) return json(403, { error: 'not_allowed' });
  }
  const f = (await newest())[plugin];
  if (!f) return json(404, { error: 'no_file' });
  const data = await readFile(f.path);
  if (b.action === 'check') return json(200, { version: f.version, size: data.length, sha256: createHash('sha256').update(data).digest('hex') });
  if (b.action !== 'get') return json(400, { error: 'bad_request' });
  return new Response(data, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${f.name}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
