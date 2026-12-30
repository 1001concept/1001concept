// Nhãn "Hơn 100 lượt tải" trên thẻ plugin: đếm từ danh sách người đã tải thật, làm tròn xuống.
// Từ 20 lượt trở xuống thì ghi đúng số thật. Chưa có lượt nào, hoặc đọc danh sách bị lỗi, thì không hiện nhãn.
import { readAll } from './key-server';

const STEPS = [50, 20]; // mốc dưới 100
// 'airender' ghi ngay ở dòng của người tải, plugin khác ghi trong ô mang mã của nó
export function count(nguoi) {
  const n = {};
  for (const p of Object.values(nguoi)) {
    if (p?.version) n.airender = (n.airender || 0) + (p.times || 1);
    for (const [k, d] of Object.entries(p || {})) if (d && typeof d === 'object' && d.version) n[k] = (n[k] || 0) + (d.times || 1);
  }
  return n;
}
// "hơn X": X luôn nhỏ hơn số thật
export const round = (n) => (n > 100 ? Math.floor((n - 1) / 100) * 100 : STEPS.find((x) => n > x) || 0);

export async function downloads() {
  try {
    return Object.fromEntries(Object.entries(count(await readAll('nguoi'))).map(([k, n]) => [k, { n: round(n) || n, more: round(n) > 0 }]));
  } catch (e) {
    console.error(`[luot-tai] ${e.code || e.message}`);
    return {};
  }
}
