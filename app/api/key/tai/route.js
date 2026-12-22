// Tải bộ cài. Gửi bằng POST để tên và số điện thoại không nằm trong địa chỉ và nhật ký máy chủ.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { downloadReady, manifest, newest } from '@/lib/key-download';
import { notify } from '@/lib/key-notify';
import { FREE, PLUGINS, allow, change, cleanEmail, cleanName, cleanPhone, ipOf, json } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!downloadReady()) return json(503, { error: 'unavailable' });
  const form = await req.formData().catch(() => null);
  if (!form) return json(400, { error: 'bad_request' });

  const files = await newest();
  if (form.get('kind') === 'info') {
    return json(200, Object.fromEntries(Object.entries(files).map(([k, f]) => [k, { version: f.version, size: f.size }])));
  }
  if (form.get('kind') === 'update') {
    // plugin hỏi có bản mới không: không cần khai thông tin, chỉ trả số bản và dung lượng
    const top = files.zip || files.rbz;
    if (!top) return json(404, { error: 'no_file' });
    const notes = await manifest();
    const rank = (v) => v.split('.').reduce((n, x) => n * 1e3 + +x, 0);
    const versions = Object.fromEntries(Object.entries(notes).filter(([v]) => /^\d+\.\d+\.\d+$/.test(v) && rank(v) <= rank(top.version))
      .map(([v, n]) => [v, { full: n?.full === true, note: String(n?.note ?? '').slice(0, 300) }]));
    return json(200, { version: top.version, zip: files.zip?.version === top.version ? files.zip.size : 0, rbz: files.rbz?.version === top.version ? files.rbz.size : 0, versions });
  }
  const f = Object.hasOwn(files, String(form.get('kind'))) ? files[form.get('kind')] : null;
  if (!f) return json(404, { error: 'no_file' });

  // Phải để lại thông tin mới tải được. Mỗi số điện thoại một dòng, tải lại thì cập nhật dòng cũ.
  const name = cleanName(form.get('name'));
  const phone = cleanPhone(form.get('phone'));
  const email = cleanEmail(form.get('email'));
  if (!name || !phone || !email) return json(400, { error: !name ? 'name' : !phone ? 'phone' : 'email' });
  if (form.get('check')) return json(200, { ok: true }); // trang tải hỏi trước để báo lỗi ngay tại ô nhập
  // cả công ty chung một mạng vẫn tải được cùng lúc, nhưng chặn tải dồn dập
  if (!allow(`tai|${ipOf(req)}`, 150, 36e5)) return json(429, { error: 'limit' });
  const at = new Date().toISOString();
  const saved = await change((all) => {
    if (!all[phone] && Object.keys(all).length >= 3000) return false;
    const own = String(form.get('kind'));
    if (Object.hasOwn(PLUGINS, own) || Object.hasOwn(FREE, own)) {
      // mỗi plugin riêng ghi riêng, không đè lên dòng của 1001 AI Render
      const before = all[phone]?.[own]?.version;
      const d = all[phone]?.[own];
      all[phone] = { ...all[phone], name, email, first: all[phone]?.first || at, last: at, [own]: { first: d?.first || at, last: at, times: (d?.times || 0) + 1, version: f.version } };
      return before === f.version ? 'again' : 'new';
    }
    const before = all[phone]?.version;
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
