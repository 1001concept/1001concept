// Tải bộ cài. Gửi bằng POST để tên và số điện thoại không nằm trong địa chỉ và nhật ký máy chủ.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { PAID, canDownload, findOrder } from '@/lib/don-hang';
import { downloadReady, manifest, newest } from '@/lib/key-download';
import { notify } from '@/lib/key-notify';
import { cleanSource } from '@/lib/phieu';
import { FREE, PLUGINS, allow, change, cleanEmail, cleanName, cleanPhone, ipOf, json, readAll } from '@/lib/key-server';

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
  // Plugin bán: phải có đơn đã xác nhận nhận tiền, thông tin lấy từ đơn.
  let who = form;
  if (Object.hasOwn(PAID, String(form.get('kind')))) {
    const order = findOrder(await readAll('don'), form.get('don'))?.[1];
    if (!order?.paid || order.plugin !== form.get('kind')) return json(402, { error: 'not_paid' });
    if (!canDownload(order)) return json(410, { error: 'downloaded' });
    who = new Map(Object.entries(order));
  }
  const name = cleanName(who.get('name'));
  const phone = cleanPhone(who.get('phone'));
  const email = cleanEmail(who.get('email'));
  if (!name || !phone || !email) return json(400, { error: !name ? 'name' : !phone ? 'phone' : 'email' });
  if (form.get('check')) return json(200, { ok: true }); // trang tải hỏi trước để báo lỗi ngay tại ô nhập
  // cả công ty chung một mạng vẫn tải được cùng lúc, nhưng chặn tải dồn dập
  if (!allow(`tai|${ipOf(req)}`, 150, 36e5)) return json(429, { error: 'limit' });
  const at = new Date().toISOString();
  if (who !== form) {
    // giữ lượt tải trong hàng đợi ghi, hai máy bấm cùng lúc cũng chỉ tính từ lần đầu
    const took = await change((all) => {
      const o = findOrder(all, form.get('don'))?.[1];
      if (!o || !canDownload(o)) return false;
      o.down ??= at;
      return true;
    }, 'don');
    if (!took) return json(410, { error: 'downloaded' });
  }
  const saved = await change((all) => {
    if (!all[phone] && Object.keys(all).length >= 3000) return false;
    const own = String(form.get('kind'));
    // nguồn chỉ ghi cho người tải lần đầu; hen: tải khi trang đã nói rõ có giới thiệu plugin khác
    const from = { nguon: all[phone] ? all[phone].nguon : cleanSource(who.get('nguon')), hen: all[phone]?.hen || (who === form ? at : undefined) };
    if (Object.hasOwn(PLUGINS, own) || Object.hasOwn(FREE, own)) {
      // mỗi plugin riêng ghi riêng, không đè lên dòng của 1001 AI Render
      const before = all[phone]?.[own]?.version;
      const d = all[phone]?.[own];
      all[phone] = { ...all[phone], ...from, name, email, first: all[phone]?.first || at, last: at, [own]: { first: d?.first || at, last: at, times: (d?.times || 0) + 1, version: f.version } };
      return before === f.version ? 'again' : 'new';
    }
    const before = all[phone]?.version;
    all[phone] = { ...all[phone], ...from, name, email, first: all[phone]?.first || at, last: at, times: (all[phone]?.times || 0) + 1, version: f.version, air: all[phone]?.air || (before ? all[phone].first : at) };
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
