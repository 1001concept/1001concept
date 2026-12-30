// Bản Pro của 1001 AI Render, gọi từ cửa sổ Pro trong plugin.
// 'info' giá và còn dùng thử được không, 'trial' dùng thử 3 ngày (mỗi máy một lần),
// 'info' và 'order' kèm ma (mã ưu đãi của nhóm) thì key tháng đầu có giá riêng.
// 'order' tạo đơn key tháng, năm hoặc gói 2 máy cho đúng máy này, 'join' nhập mã đơn: đơn mua trên web hoặc máy thứ hai của gói 2 máy, 'said' báo đã chuyển khoản hoặc đã trả qua PayPal (máy được mở tạm đến hết ngày mai, một lần), 'status' hỏi đơn.
// Chủ bấm Đã nhận tiền trong app Duyệt key thì máy được cộng ngày, plugin tự lấy key qua /api/key.
import { BANKS, PRO, TRIAL_DAYS, addProOrder, canTry, findOrder, firstNow, firstPrice, grantPro, holding, isPair, joinPro, newBuyer, payload, paypalOf, qr, startHold, startTrial, tryCode, usdOf, usdPro, webPrice } from '@/lib/don-hang';
import { notify } from '@/lib/key-notify';
import { cheated } from '@/lib/bxh';
import { voucherOf } from '@/lib/qua';
import { allow, change, cleanMachine, cleanName, cleanPhone, expired, ipOf, json, readAll, ready } from '@/lib/key-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function view(token, [code, o], bank, m) {
  const out = { token, code, term: o.term, days: o.days, amount: o.amount, second: Boolean(o.second), status: o.paid ? 'paid' : o.said ? 'said' : 'wait', hold: o.paid ? null : holding(m, code) };
  if (o.paid) return out;
  Object.assign(out, { via: o.via, paypal: paypalOf(bank, o) });
  if (!bank.account || !o.amount) return out;
  return { ...out, bank: { name: BANKS[bank.bin], account: bank.account, holder: bank.holder }, qr: qr(payload(bank, o.amount, code)) };
}

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  const raw = await req.text();
  let b = null;
  try { if (raw.length < 2000) b = JSON.parse(raw); } catch {}
  const machine = cleanMachine(b?.machine);
  if (!machine || machine.includes(':')) return json(400, { error: 'bad_request' });
  const ip = ipOf(req);

  // dò mã: mỗi mạng 40 lần một giờ
  const typed = b.ma && ['info', 'order'].includes(b.action);
  if (typed && (!allow(`ma|${ip}`, 40, 36e5) || !allow('ma', 3000, 36e5))) return json(429, { error: 'limit' });
  const { ma } = await readAll('uu-dai');

  if (b.action === 'info') {
    if (!allow(`pro|${ip}`, 3000, 6e5)) return json(429, { error: 'limit' });
    const bank = await readAll('ngan-hang');
    // máy đã mua gói 2 máy: đưa lại mã đơn để nhập ở máy thứ hai
    const [don, may] = [await readAll('don'), await readAll()];
    const deal = b.token ? findOrder(don, b.token) : null;
    const pair = deal && isPair(deal[1]) && deal[1].paid && deal[1].machine === machine ? { code: deal[0], second: Boolean(deal[1].second) } : null;
    const v = voucherOf(may[machine], don, machine);
    const old = firstPrice(may[machine], don, machine);
    const uuDai = old || !typed ? undefined : tryCode(may[machine], don, machine, b.ma, ma);
    const first = old || (uuDai === 'ok' ? firstNow() : null);
    // sự kiện: gói 2 máy giảm cho máy chưa mua Pro. Có voucher thì tính theo voucher, không cộng dồn.
    const doi = !v && newBuyer(may[machine], don, machine) ? webPrice('doi').price : PRO.doi.price;
    // giá PayPal từng gói: [giá phải trả, giá thường, giá gạch đi]. Chưa bật PayPal thì không gửi, cửa sổ Pro chỉ hiện chuyển khoản.
    const pp = bank.paypal;
    const usd = pp && Object.fromEntries(Object.entries(PRO).map(([t, { price, days, usdWas }]) => {
      const now = t === 'thang' && first ? first : t === 'doi' && doi < price ? doi : v && days < 365 ? price - v.giam : null;
      return [t, [now ? usdPro(pp, t, now, price) : usdOf(pp, t), usdOf(pp, t), usdWas].map(Number)];
    }));
    // coMa: hiện ô nhập mã trong cửa sổ Pro
    return json(200, { uuDai, coMa: Boolean(ma) && !old && newBuyer(may[machine], don, machine), pair, voucher: v && { giam: v.giam, han: v.han }, doi, thang: PRO.thang.price, first, usd, nam: PRO.nam.price, trialDays: TRIAL_DAYS, trial: canTry(may[machine]), sell: Boolean(bank.account) });
  }

  if (b.action === 'trial' || b.action === 'order') {
    const name = cleanName(b.name);
    const phone = cleanPhone(b.phone);
    if (!name || !phone) return json(400, { error: !name ? 'no_name' : 'no_phone' });
    if (!allow(`pro-gui|${ip}`, 60, 36e5)) return json(429, { error: 'limit' });
    if (b.action === 'trial') {
      const r = await change((all) => startTrial(all, machine, name, phone));
      if (r !== 'ok') return json(r === 'full' ? 429 : 409, { error: r });
      notify('thu', name);
      return json(200, { status: 'ok' });
    }
    if (!Object.hasOwn(PRO, String(b.term))) return json(400, { error: 'bad_request' });
    const bank = await readAll('ngan-hang');
    // gói chưa có giá chuyển khoản thì chỉ mua qua PayPal
    if (b.via === 'paypal' ? !bank.paypal : !bank.account || !PRO[b.term].price) return json(409, { error: 'no_bank' });
    const m = (await readAll())[machine];
    if (cheated(m)) return json(403, { error: 'stopped' });
    let wrong = null; // mã ưu đãi không dùng được: báo khách, không tạo đơn với giá khác giá đang hiện
    const made = await change((all) => {
      // giá tháng đầu và voucher không cộng dồn: voucher để dành cho lần sau. Key năm không dùng voucher. goc: giá trước khi giảm.
      const old = b.term === 'thang' && firstPrice(m, all, machine);
      const code = b.term === 'thang' && typed && !old && tryCode(m, all, machine, b.ma, ma);
      if (code && code !== 'ok') { wrong = code; return null; }
      const first = old || (code && firstNow());
      const v = !first && PRO[b.term].days < 365 && voucherOf(m, all, machine);
      const sk = b.term === 'doi' && !v && newBuyer(m, all, machine) && webPrice('doi').was ? webPrice('doi').price : 0;
      const token = addProOrder(all, b.term, { name, phone, machine, ...(v && { voucher: v.id }), ...(code && { uuDai: ma }), ...((first || v || sk) && { goc: PRO[b.term].price }) }, first || sk || (v ? PRO[b.term].price - v.giam : undefined));
      return token && { token, order: findOrder(all, token) };
    }, 'don');
    if (wrong) return json(409, { error: wrong === 'het' ? 'code_used' : 'code' });
    return made ? json(200, view(made.token, made.order, bank)) : json(429, { error: 'full' });
  }

  if (b.action === 'join') {
    if (!allow(`ghep|${ip}`, 30, 36e5) || !allow('ghep', 600, 36e5)) return json(429, { error: 'limit' });
    const now = (await readAll())[machine];
    if (now?.status === 'stopped') return json(403, { error: 'stopped' });
    const r = await change((all) => joinPro(all, String(b.code ?? '').trim().toUpperCase(), machine, now), 'don');
    if (r.error) return json(409, { error: r.error });
    if (r.fresh) await change((all) => grantPro(all, r.fresh));
    else if (expired((await readAll())[machine])) return json(409, { error: 'late' });
    return json(200, { status: 'ok' });
  }

  if (!allow(`don|${ip}`, 3000, 6e5)) return json(429, { error: 'limit' });
  const mine = (all) => {
    const found = findOrder(all, b.token);
    return found?.[1].plugin === 'pro' && found[1].machine === machine ? found : null;
  };
  if (b.action === 'status') {
    const found = mine(await readAll('don'));
    return found ? json(200, view(b.token, found, await readAll('ngan-hang'), (await readAll())[machine])) : json(404, { error: 'no_order' });
  }
  if (b.action === 'said') {
    const bank = await readAll('ngan-hang');
    const r = await change((all) => {
      const found = mine(all);
      if (!found) return null;
      const fresh = !found[1].said && !found[1].paid;
      if (fresh) found[1].said = new Date().toISOString();
      if (fresh && bank.paypal && (b.via === 'paypal' || !found[1].amount)) Object.assign(found[1], { via: 'paypal', usd: paypalOf(bank, found[1]).usd });
      return { found, fresh };
    }, 'don');
    if (!r) return json(404, { error: 'no_order' });
    if (r.fresh) await change((all) => startHold(all, r.found[1], r.found[0]));
    if (r.fresh) notify('mua-pro', `${r.found[1].name} (${r.found[0]}${r.found[1].via ? `, PayPal ${r.found[1].usd} USD` : ''})`);
    return json(200, view(b.token, r.found, bank, (await readAll())[machine]));
  }
  return json(400, { error: 'bad_request' });
}
