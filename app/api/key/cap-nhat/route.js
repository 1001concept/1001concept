// Plugin tự cập nhật: tải bản mới nhất của 1001 AI Render. Chỉ máy đã được duyệt key (còn hạn) mới tải được,
// không cần khai lại tên và số điện thoại. Máy dùng key tay hoặc máy chủ studio thì mở trang tải như cũ.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { downloadReady, newest } from '@/lib/key-download';
import { allow, cleanMachine, expired, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready() || !downloadReady()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let body;
  try {
    body = raw.length < 500 ? JSON.parse(raw) : null;
  } catch {
    body = null;
  }
  const machine = cleanMachine(body?.machine);
  if (!machine || machine.includes(':') || !['zip', 'rbz'].includes(body?.kind)) return json(400, { error: 'bad_request' });
  if (!allow(`cap|${ipOf(req)}`, 60, 36e5)) return json(429, { error: 'limit' });
  const m = (await readAll())[machine];
  if (!m || m.status !== 'ok' || expired(m)) return json(403, { error: 'not_allowed' });
  const f = (await newest())[body.kind];
  if (!f) return json(404, { error: 'no_file' });
  return new Response(Readable.toWeb(createReadStream(f.path)), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(f.size),
      'Content-Disposition': `attachment; filename="${f.name}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
