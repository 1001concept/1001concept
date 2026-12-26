// Trang /gop-y gửi vào đây (POST). GET trả ảnh kèm góp ý, chỉ cho người quản lý đã đăng nhập.
import { readFile } from 'node:fs/promises';
import { forNotice } from '@/lib/cau-hoi';
import { MAX_BYTES, MAX_IMG, addIdea, cleanIdea, dropImages, imagePath, newId, readImages, saveImages } from '@/lib/gop-y';
import { notify } from '@/lib/key-notify';
import { allow, change, ipOf, json, ready, signedIn } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const size = Number(req.headers.get('content-length'));
  if (!size || size > MAX_IMG * MAX_BYTES + 1e5) return json(413, { error: 'big' });
  const ip = ipOf(req);
  if (!allow(`gopy|${ip}`, 12, 36e5) || !allow('gopy', 150, 36e5)) return json(429, { error: 'limit' });
  const form = await req.formData().catch(() => null);
  if (!form) return json(400, { error: 'bad_request' });
  if (form.get('website')) return json(200, { ok: true }); // ô bẫy: người thật không thấy, máy tự điền thì bỏ
  const idea = cleanIdea(form);
  if (!idea) return json(400, { error: 'text' });
  const images = await readImages(form);
  if (!images) return json(400, { error: 'image' });
  const id = newId();
  await saveImages(id, images);
  if (!(await change((all) => addIdea(all, id, idea, images.length), 'gop-y'))) {
    await dropImages(id, images.length);
    return json(429, { error: 'full' });
  }
  notify('gopy', `${idea.name || 'Khách'}: ${forNotice(idea.text.replace(/\s+/g, ' '))}`);
  return json(200, { ok: true });
}

export async function GET(req) {
  if (!ready() || !signedIn(req)) return json(401, { error: 'login' });
  const p = imagePath(new URL(req.url).searchParams.get('anh'));
  const data = p && (await readFile(p).catch(() => null));
  if (!data) return json(404, { error: 'no_file' });
  return new Response(data, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
}
