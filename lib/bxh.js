// Bảng xếp hạng Xây tháp 1001 theo tháng, lấy top 3. Lưu trong bxh.json cùng chỗ với danh sách máy:
// { thang: { '2026-12': { '<mã máy>': { ten, ky, at, ngay: { '2026-12-25': lượt cao nhất ngày đó } } } }, bao: tháng đã báo kết quả }
// Điểm của tháng là tháp cao nhất trong một lượt, không cộng dồn.
// Plugin gửi lại cả tháng nên mất mạng rồi gửi bù cũng không sao.
import { QUA, planOf } from './qua';
import { cleanName, plusDays, today } from './key-server';

const TANG = 2000; // số tầng tối đa của một lượt, giống plugin
const TOP = 10;
const GIU = 12; // tháng
const MAX = 3000; // người mỗi tháng
export const monthNow = () => today().slice(0, 7);
export const monthBefore = (m) => plusDays(`${m}-01`, -1).slice(0, 7);
// Hai ngày đầu tháng vẫn nhận tầng của tháng trước từ máy mất mạng. Sau đó kết quả tháng trước là chốt.
export const closed = (m) => m < monthNow() && (m < monthBefore(monthNow()) || today().slice(8) > '02');

const total = (p) => Math.max(0, ...Object.values(p.ngay));
// bằng điểm thì ai đạt trước đứng trước
export const rank = (all, m) =>
  Object.entries(all.thang?.[m] || {}).map(([machine, p]) => ({ machine, ten: p.ten, ky: p.ky, at: p.at, tang: total(p) }))
    .filter((p) => p.tang > 0).sort((a, b) => b.tang - a.tang || a.at.localeCompare(b.at));

export function cleanScore(b) {
  const ten = cleanName(b?.ten).slice(0, 24);
  if (ten.length < 2 || !b.ngay || typeof b.ngay !== 'object') return null;
  const ngay = {};
  for (const [d, n] of Object.entries(b.ngay).slice(0, 70)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > plusDays(today(), 1) || closed(d.slice(0, 7)) || !Number.isInteger(n) || n < 1) continue;
    ngay[d] = Math.min(n, TANG);
  }
  return { ten, ngay, ky: Math.min(TANG, Math.max(0, Math.trunc(Number(b.ky)) || 0)) };
}

export function addScore(all, machine, s) {
  all.thang ??= {};
  for (const [d, n] of Object.entries(s.ngay)) {
    const m = d.slice(0, 7);
    const list = (all.thang[m] ??= {});
    if (!list[machine] && Object.keys(list).length >= MAX) continue;
    const p = (list[machine] ??= { ten: s.ten, ky: 0, at: '', ngay: {} });
    if (p.loai) continue;
    if (n > total(p)) p.at = new Date().toISOString();
    if (n > (p.ngay[d] || 0)) p.ngay[d] = n;
    p.ky = Math.max(p.ky, s.ky);
  }
  for (const list of Object.values(all.thang)) if (list[machine]) list[machine].ten = s.ten;
  for (const m of Object.keys(all.thang).sort().slice(0, -GIU)) delete all.thang[m];
}

// Rút tên khỏi bảng
export function leave(all, machine) {
  for (const [m, list] of Object.entries(all.thang || {})) if (!closed(m)) delete list[machine];
}

// Lần gọi đầu tiên sau khi chốt: trả về top 3 tháng trước để báo cho người quản lý, mỗi tháng một lần
export function toAnnounce(all) {
  const m = monthBefore(monthNow());
  if (!closed(m) || all.bao >= m) return null;
  all.bao = m;
  const top = rank(all, m).slice(0, 3);
  return top.length ? `Top 3 Xây tháp tháng ${m.slice(5)}: ${top.map((p, i) => `${i + 1}. ${p.ten} (${p.tang} tầng)`).join(', ')}.` : null;
}

// Phần gửi về plugin: chỉ có tên người chơi tự đặt, không kèm mã máy của ai
export function boardFor(all, machine) {
  const part = (m, n) => {
    const list = rank(all, m), i = list.findIndex((p) => p.machine === machine);
    return { thang: m, so: list.length, top: list.slice(0, n).map((p) => ({ ten: p.ten, tang: p.tang, ...(p.machine === machine && { toi: true }) })), toi: i < 0 ? null : { hang: i + 1, tang: list[i].tang, qua: all.thang[m][machine].qua || null } };
  };
  const before = monthBefore(monthNow());
  return { qua: [QUA[1], QUA[2], QUA[3]], nay: part(monthNow(), TOP), truoc: { ...part(before, 3), chot: closed(before) } };
}

// Phần cho app Duyệt key: kèm mã máy, tên và số điện thoại đã có trong danh sách máy
export const boardAdmin = (all, machines) =>
  [monthNow(), monthBefore(monthNow())].map((m) => ({
    thang: m, chot: closed(m),
    top: rank(all, m).slice(0, TOP).map((p, i) => ({ ...p, ...(i < 3 && { goi: planOf(machines[p.machine]), muc: QUA[i + 1], qua: all.thang[m][p.machine].qua || null }), name: machines[p.machine]?.name || '', phone: machines[p.machine]?.phone || '' })),
  }));
// Loại một máy khỏi tháng đó (điểm không thật): giữ dòng để máy không gửi lại được
export function kick(all, m, machine) {
  const p = all.thang?.[m]?.[machine];
  if (p) Object.assign(p, { ngay: {}, loai: true });
}
// Gian lận theo nội quy: xóa điểm ở mọi tháng
export const kickAll = (all, machine) => Object.keys(all.thang || {}).forEach((m) => kick(all, m, machine));
// Máy đang bị thu hồi key vì gian lận. Duyệt lại máy trong app Duyệt key thì được chơi tính điểm lại.
export const cheated = (m) => Boolean(m?.gianLan) && m.status === 'stopped';
