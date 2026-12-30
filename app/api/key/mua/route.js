// Mua plugin, cả bản Pro của 1001 AI Render (plugin 'pro' kèm term, nhập mã đơn trong plugin qua /api/key/pro): 'order' tạo đơn, 'status' hỏi đơn đã được xác nhận chưa, 'said' khách báo đã chuyển khoản.
// Plugin gọi: 'activate' gắn đơn với một máy và nhận key, 'still' hỏi đơn còn thuộc máy này không.
import { BANKS, PAID, PRO, activate, addOrder, addWebPro, boughtPro, canDownload, findOrder, payload, paypalOf, qr, webPrice } from '@/lib/don-hang';
import { notify } from '@/lib/key-notify';
import { cleanSource } from '@/lib/phieu';
import { allow, boughtKey, change, cleanEmail, cleanMachine, cleanName, cleanPhone, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function view(token, [code, o], bank) {
  const out = { token, code, plugin: o.plugin, amount: o.amount, status: o.paid ? 'paid' : o.said ? 'said' : 'wait' };
  const pro = o.plugin === 'pro';
  if (pro) out.term = o.term;
  if (o.paid) return { ...out, canGet: !pro && canDownload(o), down: o.down || '', active: Boolean(o.machine) };
  if (!o.amount) return { ...out, via: 'paypal', paypal: paypalOf(bank, o) }; // gói chưa có giá chuyển khoản
  if (!bank.account) return out;
  return { ...out, bank: { name: BANKS[bank.bin], account: bank.account, holder: bank.holder }, via: o.via, paypal: paypalOf(bank, o), qr: qr(payload(bank, o.amount, code)) };
}

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json(415, { error: 'bad_request' });
  const raw = await req.text();
  let b = null;
  try { if (raw.length < 2000) b = JSON.parse(raw); } catch {}
  if (!b || typeof b !== 'object') return json(400, { error: 'bad_request' });
  const ip = ipOf(req);

  if (b.action === 'activate' || b.action === 'still') {
    const code = String(b.code ?? '').slice(0, 20);
    const machine = cleanMachine(b.machine);
    if (!machine || machine.includes(':') || !Object.hasOwn(PAID, String(b.plugin))) return json(400, { error: 'bad_request' });
    if (b.action === 'still') {
      if (!allow(`still|${ip}`, 3000, 6e5)) return json(429, { error: 'limit' });
      const all = await readAll('don');
      const o = Object.hasOwn(all, code) ? all[code] : null;
      // không thấy đơn thì không kết luận gì, để lỗi dữ liệu phía máy chủ không khóa máy của khách
      return json(200, { status: !o ? 'unknown' : o.paid && o.machine === machine ? 'ok' : 'gone' });
    }
    if (!allow(`kich-hoat|${ip}`, 40, 36e5)) return json(429, { error: 'limit' }); // chặn dò mã đơn
    const r = await change((all) => activate(all, b.plugin, code, machine), 'don');
    if (r.error) return json(r.error === 'no_order' ? 404 : r.error === 'not_paid' ? 402 : 409, { error: r.error });
    return json(200, { status: 'ok', key: boughtKey(b.plugin, machine, r.order.name) });
  }

  const bank = await readAll('ngan-hang');

  if (b.action === 'order') {
    const pro = b.plugin === 'pro';
    if (!Object.hasOwn(pro ? PRO : PAID, String(pro ? b.term : b.plugin))) return json(400, { error: 'bad_request' });
    if (pro && !PRO[b.term].price ? !bank.paypal : !bank.account) return json(503, { error: 'no_bank' });
    const name = cleanName(b.name);
    const phone = cleanPhone(b.phone);
    const email = cleanEmail(b.email);
    if (!name || !phone || !email) return json(400, { error: !name ? 'name' : !phone ? 'phone' : 'email' });
    if (!allow(`mua|${ip}`, 40, 36e5)) return json(429, { error: 'limit' });
    if (pro) {
      const { price, was } = webPrice(b.term);
      // sự kiện vừa bắt đầu hoặc vừa hết trong lúc trang đang mở: không tạo đơn khác giá khách đang thấy
      if (b.gia !== undefined && b.gia !== (price ?? 0)) return json(409, { error: 'price' });
      if (was && boughtPro(await readAll('don'), phone)) return json(409, { error: 'first' });
    }
    const made = await change((all) => {
      const who = { name, phone, email, lang: b.lang === 'en' ? 'en' : 'vi', nguon: cleanSource(b.nguon) };
      const token = pro ? addWebPro(all, b.term, who) : addOrder(all, b.plugin, who);
      return token && { token, order: findOrder(all, token) };
    }, 'don');
    if (!made) return json(429, { error: 'limit' });
    return json(200, view(made.token, made.order, bank));
  }

  if (!allow(`don|${ip}`, 3000, 6e5)) return json(429, { error: 'limit' });
  if (b.action === 'status') {
    const found = findOrder(await readAll('don'), b.token);
    return found ? json(200, view(b.token, found, bank)) : json(404, { error: 'no_order' });
  }
  if (b.action === 'said') {
    const r = await change((all) => {
      const found = findOrder(all, b.token);
      if (!found) return null;
      const fresh = !found[1].said && !found[1].paid;
      if (fresh) found[1].said = new Date().toISOString();
      if (fresh && (b.via === 'paypal' || !found[1].amount) && bank.paypal) Object.assign(found[1], { via: 'paypal', usd: paypalOf(bank, found[1]).usd });
      return { found, fresh };
    }, 'don');
    if (!r) return json(404, { error: 'no_order' });
    if (r.fresh) notify(`mua-${r.found[1].plugin}`, `${r.found[1].name} (${r.found[0]}${r.found[1].via ? `, PayPal ${r.found[1].usd} USD` : ''})`);
    return json(200, view(b.token, r.found, bank));
  }
  return json(400, { error: 'bad_request' });
}
