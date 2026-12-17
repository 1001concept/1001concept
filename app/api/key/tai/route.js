// Tải bộ cài. Gửi bằng POST để mã tải không nằm trong địa chỉ và nhật ký máy chủ.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { codeOk, downloadReady, newest } from '@/lib/key-download';
import { notify } from '@/lib/key-notify';
import { allow, change, cleanEmail, cleanName, cleanPhone, ipOf, json } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!downloadReady()) return json(503, { error: 'unavailable' });
  const form = await req.formData().catch(() => null);
  if (!form) return json(400, { error: 'bad_request' });
  // chỉ đếm lần gõ sai: cả công ty chung một mạng vẫn tải được cùng lúc
  if (!codeOk(form.get('code'))) return allow(`tai|${ipOf(req)}`, 40, 6e5) ? json(401, { error: 'code' }) : json(429, { error: 'limit' });

  const files = await newest();
  if (form.get('kind') === 'info') {
    return json(200, Object.fromEntries(Object.entries(files).map(([k, f]) => [k, { version: f.version, size: f.size }])));
  }
  const f = Object.hasOwn(files, String(form.get('kind'))) ? files[form.get('kind')] : null;
  if (!f) return json(404, { error: 'no_file' });

  // Phải để lại thông tin mới tải được. Mỗi số điện thoại một dòng, tải lại thì cập nhật dòng cũ.
  const name = cleanName(form.get('name'));
  const phone = cleanPhone(form.get('phone'));
  const email = cleanEmail(form.get('email'));
  if (!name || !phone || !email) return json(400, { error: !name ? 'name' : !phone ? 'phone' : 'email' });
  if (form.get('check')) return json(200, { ok: true }); // trang tải hỏi trước để báo lỗi ngay tại ô nhập
  const at = new Date().toISOString();
  const saved = await change((all) => {
    const before = all[phone]?.version;
    if (!all[phone] && Object.keys(all).length >= 3000) return false;
    all[phone] = { ...all[phone], name, email, first: all[phone]?.first || at, last: at, times: (all[phone]?.times || 0) + 1, version: f.version };
    return before === f.version ? 'again' : 'new'; // tải lại cùng bản thì không báo nữa
  }, 'nguoi');
  if (!saved) return json(429, { error: 'limit' });
  if (saved === 'new') notify(form.get('kind'), name);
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
