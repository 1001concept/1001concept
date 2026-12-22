// Bán plugin trả một lần: đơn hàng, tài khoản nhận tiền và mã QR chuyển khoản (chuẩn VietQR/NAPAS, tự tạo, không gửi đi đâu).
// Đơn nằm ở KEY_DATA_DIR/don.json, tài khoản nhận tiền ở KEY_DATA_DIR/ngan-hang.json, nhập trong app Duyệt key.
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import qrcode from 'qrcode-generator';
import { cleanName } from './key-server';

// Plugin bán: đổi giá ở đây là trang, mã QR và đơn mới đổi theo. was: giá cũ gạch đi.
export const PAID = { led: { price: 49000, was: 79000, prefix: 'LED' } };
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

// Đơn: { plugin, amount, name, phone, email, at, said (khách báo đã chuyển), paid (đã xác nhận), hash,
//   down (tải lần đầu lúc), machine (mã máy đã kích hoạt), active (kích hoạt lúc) }
// Mã đơn nằm trong nội dung chuyển khoản nên không bí mật; tải plugin cần thêm mã riêng chỉ máy khách giữ.
const LETTERS = 'ACDEFGHJKLMNPQRTUVWXY34679';
const MAX_ORDERS = 3000;
const hashOf = (t) => createHash('sha256').update(String(t)).digest('hex');

export function addOrder(all, plugin, who) {
  // đơn bỏ dở quá 30 ngày thì dọn; đơn khách đã báo chuyển thì giữ cho chủ xem
  const old = Date.now() - 30 * 864e5;
  for (const [k, o] of Object.entries(all)) if (!o.paid && !o.said && Date.parse(o.at) < old) delete all[k];
  if (Object.keys(all).length >= MAX_ORDERS) return null;
  let code;
  do code = PAID[plugin].prefix + Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (all[code]);
  const secret = randomBytes(18).toString('base64url');
  all[code] = { plugin, amount: PAID[plugin].price, ...who, at: new Date().toISOString(), hash: hashOf(secret) };
  return `${code}.${secret}`;
}
// token = mã đơn.mã riêng; trả [mã đơn, đơn] hoặc null
export function findOrder(all, token) {
  const [code, secret] = String(token ?? '').split('.');
  const o = Object.hasOwn(all, code) ? all[code] : null;
  return o && secret && timingSafeEqual(Buffer.from(o.hash), Buffer.from(hashOf(secret))) ? [code, o] : null;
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
