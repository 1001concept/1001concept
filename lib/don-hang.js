// Bán plugin trả một lần: đơn hàng, tài khoản nhận tiền và mã QR chuyển khoản (chuẩn VietQR/NAPAS, tự tạo, không gửi đi đâu).
// Đơn nằm ở KEY_DATA_DIR/don.json, tài khoản nhận tiền ở KEY_DATA_DIR/ngan-hang.json, nhập trong app Duyệt key.
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import qrcode from 'qrcode-generator';
import { cleanName, expired, plusDays, today } from './key-server';

// Plugin bán: đổi giá ở đây là trang, mã QR và đơn mới đổi theo. was: giá cũ gạch đi.
// usd: giá qua PayPal cho khách nước ngoài.
// first + slots: giá cho số lượt mua đầu tiên, hết lượt thì tự về price.
export const PAID = {
  led: { price: 49000, was: 79000, usd: 7, prefix: 'LED' },
  ceiling: { price: 139000, first: 79000, slots: 30, usd: 11, prefix: 'TRAN' },
  uvmap: { price: 59000, was: 99000, usd: 7, prefix: 'UV' },
  smax: { price: 79000, usd: 7, prefix: 'MAX' },
};
// Giá đang bán: { price, was, left }. Lượt mua tính đơn đã nhận tiền và đơn khách đã báo chuyển; chủ xóa đơn thì lượt đó mở lại.
export function priceNow(all, id) {
  const { price, was, first, slots } = PAID[id];
  if (!first) return { price, was };
  const left = slots - Object.values(all).filter((o) => o.plugin === id && (o.paid || o.said)).length;
  return left > 0 ? { price: first, was: price, left } : { price };
}
// Bản Pro của 1001 AI Render: key theo tháng, theo năm cho một máy; 'doi' và 'doinam' là key tháng, năm cho hai máy. Đổi giá ở đây là cửa sổ Pro trong plugin đổi theo.
// usd: giá qua PayPal, usdWas: giá gạch đi. Gói chưa có price thì chỉ mua qua PayPal. Gói hai máy phải có mã bắt đầu bằng PD để plugin nhận ra khi nhập ở máy thứ hai.
export const PRO = {
  thang: { price: 199000, first: 149000, usd: 12, usdWas: 15, days: 30, prefix: 'PT' },
  doi: { price: 329000, usd: 17, usdWas: 20, days: 30, may: 2, prefix: 'PD' },
  nam: { price: 1990000, usd: 94, usdWas: 115, days: 365, prefix: 'PN' },
  doinam: { usd: 174, usdWas: 188, days: 365, may: 2, prefix: 'PD' },
};
export const isPair = (o) => PRO[o?.term]?.may === 2;
export const TRIAL_DAYS = 3;
// Giá tháng đầu (first) dành cho máy đã có key trước ngày này, tức người dùng trước khi có bản Pro. Mỗi máy một lần.
export const OLD_BEFORE = '2027-02-01';
// Sự kiện Tết Dương lịch 2027: trong các ngày này (giờ Việt Nam, tính cả hai đầu) giá tháng đầu là 99.000đ, cho cả người dùng cũ lẫn người nhập mã ưu đãi nhóm. Hết ngày cuối tự về PRO.thang.first.
const SU_KIEN = { from: '2027-01-01', to: '2027-01-07', first: 99000, doi: 190000 };
// Trang web dùng chung lịch này: trong sự kiện key tháng (first) và gói 2 máy (doi) trên web tự về giá sự kiện, không cần nhập mã. Trong plugin, gói 2 máy cũng vậy với máy chưa mua Pro. Lần sự kiện tới chỉ sửa một dòng trên.
const inEvent = (day) => day >= SU_KIEN.from && day <= SU_KIEN.to;
export const firstNow = (day = today()) => (inEvent(day) ? SU_KIEN.first : PRO.thang.first);
// Giá một gói Pro khi mua trên web: { price, was, to }. was và to chỉ có trong sự kiện.
export const webPrice = (term, day = today()) => {
  const price = inEvent(day) && { thang: SU_KIEN.first, doi: SU_KIEN.doi }[term];
  return price ? { price, was: PRO[term].price, to: SU_KIEN.to } : { price: PRO[term].price };
};
export const money = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '.')}đ`;

export const BANKS = {
  970436: 'Vietcombank', 970415: 'VietinBank', 970418: 'BIDV', 970405: 'Agribank', 970407: 'Techcombank', 970422: 'MB Bank',
  970416: 'ACB', 970432: 'VPBank', 970423: 'TPBank', 970403: 'Sacombank', 970437: 'HDBank', 970441: 'VIB', 970443: 'SHB',
  970431: 'Eximbank', 970426: 'MSB', 970448: 'OCB', 970440: 'SeABank', 970449: 'LPBank', 970428: 'Nam A Bank', 970425: 'ABBANK',
  970409: 'Bac A Bank', 970412: 'PVcomBank', 970454: 'BVBank', 970429: 'SCB', 970452: 'KienlongBank', 970427: 'VietABank',
  970419: 'NCB', 970424: 'Shinhan Bank', 970430: 'PGBank', 970438: 'BaoViet Bank', 970433: 'VietBank', 970400: 'Saigonbank',
  970414: 'MBV', 546034: 'CAKE', 963388: 'Timo', 422589: 'CIMB', 970457: 'Woori Bank',
};

// Tài khoản nhận tiền: { bin, account, holder }. Trả null nếu nhập sai.
export function cleanBank(b) {
  const bin = String(b?.bin ?? '');
  const account = String(b?.account ?? '').replace(/[\s.-]/g, '').toUpperCase();
  const holder = cleanName(b?.holder).normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'D').toUpperCase();
  return Object.hasOwn(BANKS, bin) && /^[0-9A-Z]{5,19}$/.test(account) && holder ? { bin, account, holder } : null;
}

// PayPal: chủ nhập link paypal.me và giá USD từng plugin trong app Duyệt key, cất chung chỗ với tài khoản ngân hàng. Chưa nhập giá thì lấy usd trong PAID và PRO.
// Tài khoản Việt Nam, theo paypal.com/vn/webapps/mpp/merchant-fees (bản 28/05/2026): nhận tiền 4,4% + 0,30 USD, đổi sang VND 4% (fx), rút 60.000đ mỗi lần, chia 10 đơn (out, USD).
// tax: thuế tạm tính 7%. Chỉ để app ước tính tiền về tay, không đổi giá bán.
export const PP_FEE = { pct: 0.044, fixed: 0.3, fx: 0.04, tax: 0.07, out: 0.23 };
const USD = Object.fromEntries(Object.entries({ ...PAID, ...PRO }).map(([id, p]) => [id, p.usd]));
export function cleanPaypal(b) {
  const name = String(b?.link ?? '').trim().replace(/^(https?:\/\/)?(www\.)?(paypal\.me|paypal\.com\/paypalme)\//i, '').replace(/[/?#].*$/, '');
  const gia = Object.fromEntries(Object.keys(USD).map((id) => [id, Number(String(b?.gia?.[id] ?? '').trim().replace(',', '.'))]));
  return /^[a-z0-9]{1,20}$/i.test(name) && Object.values(gia).every((v) => v >= 1 && v <= 500) ? { name, gia } : null;
}
export const usdOf = (paypal, id) => Number(paypal?.gia?.[id] ?? USD[id]).toFixed(2);
// Đơn Pro có giá tháng đầu hoặc voucher (goc: giá trước khi giảm): PayPal giảm cùng tỷ lệ, làm tròn lên 0,5 USD
export const usdPro = (paypal, term, amount, goc) => (goc ? Math.max(1, Math.ceil((usdOf(paypal, term) * amount * 2) / goc) / 2).toFixed(2) : usdOf(paypal, term));
// Khách báo đã trả qua PayPal rồi thì giữ nguyên số USD lúc đó, đổi giá sau không ảnh hưởng
export function paypalOf(bank, o) {
  if (!bank.paypal) return undefined;
  const amount = o.usd || (o.plugin === 'pro' ? usdPro(bank.paypal, o.term, o.amount, o.goc) : usdOf(bank.paypal, o.plugin));
  return { usd: amount, url: `https://www.paypal.com/paypalme/${bank.paypal.name}/${amount}USD` };
}

const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
function crc16(s) {
  let c = 0xffff;
  for (const ch of s) {
    c ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
export function payload(bank, amount, note) {
  const to = tlv('00', 'A000000727') + tlv('01', tlv('00', bank.bin) + tlv('01', bank.account)) + tlv('02', 'QRIBFTTA');
  const s = `${tlv('00', '01')}${tlv('01', '12')}${tlv('38', to)}${tlv('53', '704')}${tlv('54', String(amount))}${tlv('58', 'VN')}${tlv('62', tlv('08', note))}6304`;
  return s + crc16(s);
}
// Mã QR dạng nét vẽ SVG: { size, d }, đã chừa lề trắng 4 ô
export function qr(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return { size: n + 8, d };
}

// Đơn: { plugin, amount, name, phone, email, at, said (khách báo đã chuyển), via ('paypal' nếu trả qua PayPal), usd, paid (đã xác nhận), hash, lang, links (mã băm của link gửi email), mail (soạn thư lúc),
//   down (tải lần đầu lúc), machine (mã máy đã kích hoạt), active (kích hoạt lúc) }
// Mã đơn nằm trong nội dung chuyển khoản nên không bí mật; tải plugin cần thêm mã riêng chỉ máy khách giữ.
const LETTERS = 'ACDEFGHJKLMNPQRTUVWXY34679';
const MAX_ORDERS = 3000;
const hashOf = (t) => createHash('sha256').update(String(t)).digest('hex');

export function addOrder(all, plugin, who, item = { ...PAID[plugin], ...priceNow(all, plugin) }) {
  // đơn bỏ dở quá 30 ngày thì dọn; đơn khách đã báo chuyển thì giữ cho chủ xem
  const old = Date.now() - 30 * 864e5;
  for (const [k, o] of Object.entries(all)) if (!o.paid && !o.said && Date.parse(o.at) < old) delete all[k];
  if (Object.keys(all).length >= MAX_ORDERS) return null;
  let code;
  do code = item.prefix + Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (all[code]);
  const secret = randomBytes(18).toString('base64url');
  all[code] = { plugin, amount: item.price, ...who, at: new Date().toISOString(), hash: hashOf(secret) };
  return `${code}.${secret}`;
}
// token = mã đơn.mã riêng; trả [mã đơn, đơn] hoặc null
export function findOrder(all, token) {
  const [code, secret] = String(token ?? '').split('.');
  const o = Object.hasOwn(all, code) ? all[code] : null;
  if (!o || !secret) return null;
  const h = Buffer.from(hashOf(secret));
  return [o.hash, ...(o.links || [])].some((x) => timingSafeEqual(Buffer.from(x), h)) ? [code, o] : null;
}
// Link tải để gửi qua email: mã riêng của khách chỉ lưu dạng băm nên mỗi lần soạn thư cấp thêm một mã, giữ 5 mã gần nhất
export function mailLink(o, code) {
  const secret = randomBytes(18).toString('base64url');
  o.links = [...(o.links || []), hashOf(secret)].slice(-5);
  o.mail = new Date().toISOString();
  return `${code}.${secret}`;
}

// Mỗi đơn tải một lần. Trong 15 phút đầu vẫn bấm lại được, phòng khi tải lỗi giữa chừng; sau đó chủ mở lại trong app Duyệt key.
const AGAIN_MS = 15 * 6e4;
export const canDownload = (o) => Boolean(o.paid) && (!o.down || Date.now() - Date.parse(o.down) < AGAIN_MS);

// Mỗi đơn kích hoạt một máy: máy đầu tiên nhập mã đơn được giữ chỗ, nhập lại trên chính máy đó thì vẫn được.
export function activate(all, plugin, code, machine) {
  const o = Object.hasOwn(all, code) ? all[code] : null;
  if (!o || o.plugin !== plugin) return { error: 'no_order' };
  if (!o.paid) return { error: 'not_paid' };
  if (o.machine && o.machine !== machine) return { error: 'used' };
  if (!o.machine) Object.assign(o, { machine, active: new Date().toISOString() });
  return { order: o };
}

// ── Bản Pro ──
// Mỗi máy một đơn chờ: đổi gói hay gửi lại thì bỏ đơn cũ chưa báo chuyển tiền
export function addProOrder(all, term, who, amount = PRO[term].price ?? 0) {
  for (const [k, o] of Object.entries(all)) if (o.plugin === 'pro' && o.machine === who.machine && !o.paid && !o.said) delete all[k];
  const days = PRO[term].days;
  // gia hạn gói 2 máy: giữ nguyên máy đã ghép ở lần mua trước
  const last = isPair({ term }) && Object.values(all).filter((o) => isPair(o) && o.paid && o.second && [o.machine, o.second].includes(who.machine)).sort((a, b) => b.paid.localeCompare(a.paid))[0];
  const pair = last ? { second: last.machine === who.machine ? last.second : last.machine, secondDays: days } : {};
  return addOrder(all, 'pro', { ...who, term, days, ...pair }, { ...PRO[term], price: amount });
}

// Đơn Pro mua trên web: chưa biết máy nào, khách nhập mã đơn trong plugin ("Tôi đã có key"). Mã luôn bắt đầu bằng PD, kiểu mã plugin từ 1.4.4 nhận ra.
// Giá theo webPrice; voucher và mã ưu đãi tính theo máy nên chỉ có khi mua trong plugin.
// lan1: đơn giá sự kiện, chỉ nhập được vào máy chưa từng mua Pro. goc: giá trước khi giảm, để PayPal giảm cùng tỷ lệ.
export function addWebPro(all, term, who) {
  const { price, was } = webPrice(term);
  return addOrder(all, 'pro', { ...who, term, days: PRO[term].days, web: true, ...(was && { lan1: true, goc: was }) }, { prefix: 'PD', price: price ?? 0 });
}
export const boughtPro = (all, phone) => Object.values(all).some((o) => o.plugin === 'pro' && o.phone === phone && (o.paid || o.said));

// Nhập mã đơn trong plugin. Đơn web: máy đầu tiên nhập nhận đủ ngày, tính từ lúc nhập. Gói 2 máy: máy thứ hai cùng hết một lúc với máy thứ nhất nên chỉ nhận số ngày còn lại.
// fresh: phần ngày vừa được cộng cho máy này
export function joinPro(all, code, machine, m) {
  const o = Object.hasOwn(all, code) ? all[code] : null;
  if (!o || o.plugin !== 'pro' || !(o.web || isPair(o))) return { error: 'no_order' };
  if (!o.paid) return { error: 'not_paid' };
  if (o.web && !o.machine) {
    if (o.lan1 && !newBuyer(m, all, machine)) return { error: 'code_used' };
    Object.assign(o, { machine, active: new Date().toISOString() });
    return { order: o, fresh: { ...o } };
  }
  if (o.machine === machine) return o.web ? { order: o } : { error: 'same' };
  if (!isPair(o)) return { error: 'used' };
  if (o.second) return o.second === machine ? { order: o } : { error: 'used' };
  const vn = new Date(Date.parse(o.active || o.paid) + 7 * 36e5).toISOString().slice(0, 10);
  const left = o.days - Math.round((Date.parse(today()) - Date.parse(vn)) / 864e5);
  if (left < 1) return { error: 'late' };
  Object.assign(o, { second: machine, secondDays: left });
  return { order: o, fresh: secondOf(o) };
}
// phần của máy thứ hai trong đơn, để cộng hoặc trừ ngày như một đơn riêng
export const secondOf = (o) => (o.second ? { ...o, machine: o.second, days: o.secondDays } : null);

// Người dùng cũ chưa mua lần nào: tháng đầu giá riêng
export function firstPrice(m, all, machine) {
  const old = m?.approved && m.asked && m.asked < OLD_BEFORE && (!m.trial || m.cu) && !m.pro && m.status !== 'stopped';
  return old && !Object.values(all).some((o) => o.plugin === 'pro' && o.machine === machine && (o.paid || o.said)) ? firstNow() : null;
}

// Mã ưu đãi đăng trong nhóm: { ma, at } ở KEY_DATA_DIR/uu-dai.json, chủ đặt trong app Duyệt key. Máy nào nhập đúng mã thì key tháng đầu có giá
// PRO.thang.first, kể cả máy mới hay đã dùng thử. Mỗi máy một lần: đã mua Pro hoặc đã báo chuyển tiền thì thôi.
export function cleanCode(v) {
  const c = String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{4,16}$/.test(c) ? c : null;
}
// 'ok' được giảm, 'sai' mã không đúng hoặc đã tắt, 'het' máy này không còn được giá tháng đầu
export function tryCode(m, all, machine, code, ma) {
  if (!ma || cleanCode(code) !== ma) return 'sai';
  return newBuyer(m, all, machine) ? 'ok' : 'het';
}
export const newBuyer = (m, all, machine) => m?.status !== 'stopped' && !m?.pro && !Object.values(all).some((o) => o.plugin === 'pro' && (o.machine === machine || o.second === machine) && (o.paid || o.said));

// Khách báo đã chuyển khoản: mở tạm đến hết ngày mai trong lúc chờ xác nhận, mỗi máy một lần. Máy đang còn Pro đến lúc đó thì không cần.
export function startHold(all, o, code) {
  const m = all[o.machine];
  const end = plusDays(today(), 1);
  if (m?.hold || m?.status === 'stopped') return;
  const live = m?.status === 'ok' && !expired(m);
  if (live && (!m.until || m.until >= end)) return;
  if (!m && Object.keys(all).length >= 5000) return;
  all[o.machine] = { ...m, name: m?.name || o.name, phone: m?.phone || o.phone, status: 'ok', until: end, asked: m?.asked ?? new Date().toISOString(), hold: { code, end, from: live ? m.until : '' } };
}
export const holding = (m, code) => (m?.hold && m.hold.code === code && m.status === 'ok' && m.until === m.hold.end && !expired(m) ? m.until : null);
// Chủ xóa đơn vì không thấy tiền: bỏ luôn phần mở tạm
export function endHold(all, o, code) {
  const m = all[o.machine];
  if (holding(m, code)) m.until = m.hold.from || plusDays(today(), -1);
}

// Máy nào cũng được dùng thử một lần, kể cả máy từng có key hoặc đã được duyệt key. Trừ máy bị chặn, và máy đang còn Pro thì đợi hết hạn.
export const canTry = (m) => !m || (!m.trial && m.status !== 'stopped' && (m.status !== 'ok' || expired(m)));
export function startTrial(all, machine, name, phone) {
  const m = all[machine];
  if (!canTry(m)) return 'trial_used';
  if (!m && Object.keys(all).length >= 5000) return 'full';
  const now = new Date().toISOString();
  all[machine] = { ...m, name, phone, status: 'ok', until: plusDays(today(), TRIAL_DAYS), asked: m?.asked ?? now, approved: m?.approved ?? now, trial: now, ...(m?.approved && { cu: true }) }; // cu: người dùng cũ, thử xong vẫn còn giá tháng đầu
  return 'ok';
}

// Đã nhận tiền: cộng ngày vào hạn đang còn, hết hạn rồi thì tính từ hôm nay. Máy không giới hạn thì giữ nguyên.
export function grantPro(all, o) {
  let m = all[o.machine];
  // đang mở tạm: tính như chưa mở, để ngày mở tạm không cộng vào gói
  if (m?.hold && m.until === m.hold.end) m = { ...m, until: m.hold.from || plusDays(today(), -1) };
  const live = m?.status === 'ok' && !expired(m);
  if (live && !m.until) return;
  const now = new Date().toISOString();
  all[o.machine] = { ...m, name: m?.name || o.name, phone: m?.phone || o.phone, status: 'ok', until: plusDays(live ? m.until : today(), o.days), asked: m?.asked ?? now, approved: now, pro: o.term };
}
// Bỏ xác nhận: trừ lại đúng số ngày đã cộng
export function takeBackPro(all, o) {
  const m = all[o.machine];
  if (m?.status === 'ok' && m.until) m.until = plusDays(m.until, -o.days - (m.until === plusDays(today(), o.days) ? 1 : 0));
  if (m) delete m.pro;
}
