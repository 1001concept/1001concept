// Quà của trò Xây tháp 1001. Top 3 tháng: Pro được voucher trừ vào lần mua Pro theo tháng kế tiếp, Classic được cộng ngày Pro. Đủ 1001 tầng: gói nào cũng được 30 ngày Pro.
// Chủ bấm Trao quà trong app Duyệt key thì mới có hiệu lực. Đổi mức quà: sửa QUA, plugin và app hiện theo.
import { TRIAL_DAYS } from './don-hang';
import { expired, plusDays, today } from './key-server';

export const QUA = { 1: { giam: 50000, ngay: 7 }, 2: { giam: 30000, ngay: 5 }, 3: { giam: 10000, ngay: 3 }, thap: { ngay: 30 }, khung: { ngay: 7 }, khungTop: { ngay: 30 } }; // khung, khungTop: sự kiện Khung đầu tiên của năm 2027
const HAN = 45; // voucher dùng được trong chừng này ngày, đủ cho lần gia hạn tháng tới

const dayVN = (iso) => new Date(Date.parse(iso) + 7 * 36e5).toISOString().slice(0, 10);
// Hạn vẫn đúng bằng ngày bắt đầu thử cộng số ngày thử: chưa mua, chưa được tặng hay gia hạn thêm
export const onTrial = (m) => Boolean(m?.trial && m.until && m.until !== m.hold?.end && m.until === plusDays(dayVN(m.trial), TRIAL_DAYS));
// Đang dùng thử, đang dùng ngày được tặng hoặc đang mở tạm chờ xác nhận tiền thì vẫn tính là Classic
export function planOf(m) {
  if (m?.status !== 'ok' || expired(m)) return 'classic';
  const free = m.until && (m.until === m.tang || m.until === m.hold?.end || onTrial(m));
  return free ? 'classic' : 'pro';
}

// id: 'thap' (mốc 1001 tầng, mỗi máy một lần), 'khung2027', 'khung2027-top' (sự kiện) hoặc 'bxh-2026-12'. Trả về món quà đã trao, null nếu đã trao rồi hoặc máy bị dừng.
export function give(all, machine, muc, id, ten) {
  const m = all[machine];
  if (m?.status === 'stopped' || m?.qua?.[id]) return null;
  const now = new Date().toISOString(), q = QUA[muc];
  if (planOf(m) === 'pro' && !q.giam) {
    if (m.until) m.until = plusDays(m.until, q.ngay); // máy không giới hạn thì giữ nguyên
    m.qua = { ...m.qua, [id]: now };
    return { ngay: q.ngay };
  }
  if (planOf(m) === 'pro') {
    const qua = { giam: q.giam, han: plusDays(today(), HAN) };
    m.voucher = [...(m.voucher || []), { id, ...qua }];
    m.qua = { ...m.qua, [id]: now };
    return qua;
  }
  const live = m?.status === 'ok' && !expired(m);
  const until = plusDays(live ? m.until : today(), q.ngay);
  // không ghi approved: máy vẫn còn lượt dùng thử
  all[machine] = { ...m, name: m?.name || ten, phone: m?.phone || '', status: 'ok', until, tang: until, asked: m?.asked ?? now, qua: { ...m?.qua, [id]: now } };
  return { ngay: q.ngay };
}

// Voucher dùng được của máy: bỏ cái đã dùng, hết hạn, hay đang nằm trong đơn khách đã báo chuyển tiền
export function voucherOf(m, orders, machine) {
  const held = Object.values(orders).filter((o) => o.machine === machine && o.voucher && o.said && !o.paid).map((o) => o.voucher);
  return (m?.voucher || []).filter((v) => !v.dung && v.han >= today() && !held.includes(v.id)).sort((a, b) => b.giam - a.giam || a.han.localeCompare(b.han))[0] || null;
}
// Đơn được xác nhận thì voucher coi như đã dùng, bỏ xác nhận thì trả lại
export function spend(all, o, code, on) {
  const v = o.voucher && all[o.machine]?.voucher?.find((x) => x.id === o.voucher);
  if (v && on && !v.dung) v.dung = code;
  if (v && !on && v.dung === code) delete v.dung;
}
