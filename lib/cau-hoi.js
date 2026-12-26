// Câu hỏi mà trợ lý trong plugin chưa trả lời được: ghi lại, gợi ý hướng xử lý, nhận câu trả lời của người quản lý.
// Lưu trong cau-hoi.json cùng chỗ với danh sách máy. Tên và số điện thoại không chép vào đây, lấy từ danh sách máy khi xem.
import { randomBytes } from 'node:crypto';
import { expired } from './key-server';

const MAX_OPEN = 400; // câu chưa xử lý giữ tối đa
const MAX_ALL = 1500;
const MAX_WHO = 40; // số máy ghi lại cho một câu trùng nhau

const line = (v, n) => String(v ?? '').normalize('NFC').replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const text = (v, n) => String(v ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]/gu, ' ').trim().slice(0, n);
const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
const ver = (v) => String(v ?? '').replace(/[^\d.]/g, '').slice(0, 12);
export const cleanId = (v) => (/^[0-9a-f]{12}$/.test(String(v ?? '')) ? String(v) : null);

export function cleanAsk(b) {
  const q = line(b?.q, 300);
  if (flat(q).length < 2) return null;
  return {
    q,
    why: ['chua', 'lech', 'khong'].includes(b.why) ? b.why : 'chua', // chưa có câu, gợi ý không trúng, làm theo mà chưa được
    seen: line(b.seen, 160), // câu trả lời khách đã xem
    near: (Array.isArray(b.near) ? b.near : []).slice(0, 3).map((x) => line(x, 160)).filter(Boolean),
    msg: line(b.msg, 400), // thông báo plugin đang hiện
    su: ver(b.su),
    version: ver(b.version),
    plan: b.plan === 'pro' ? 'pro' : 'classic',
    lang: b.lang === 'en' ? 'en' : 'vi',
  };
}

// Câu giống nhau và chưa xử lý thì gộp. Trả về { id, fresh }, null khi đã đầy.
export function addAsk(all, machine, a) {
  const now = new Date().toISOString();
  const key = flat(a.q);
  const old = Object.entries(all).find(([, x]) => !x.done && flat(x.q) === key && x.why === a.why);
  if (old) {
    const [id, x] = old;
    const mine = Object.hasOwn(x.who, machine);
    if (!mine && Object.keys(x.who).length >= MAX_WHO) return { id, fresh: false };
    x.who[machine] = now;
    Object.assign(x, { last: now, count: x.count + 1, msg: a.msg || x.msg, version: a.version, su: a.su });
    return { id, fresh: false };
  }
  if (Object.values(all).filter((x) => !x.done).length >= MAX_OPEN) return null;
  const list = Object.entries(all);
  if (list.length >= MAX_ALL) for (const [id] of list.filter(([, x]) => x.done && !x.all).sort((p, r) => p[1].last.localeCompare(r[1].last)).slice(0, 100)) delete all[id];
  const id = randomBytes(6).toString('hex');
  all[id] = { ...a, at: now, last: now, count: 1, who: { [machine]: now } };
  return { id, fresh: true };
}

// Hướng xử lý suy ra từ những gì đã biết về máy đó. Chỉ nêu điều có căn cứ, không đoán nguyên nhân.
const older = (a, b) => {
  const p = a.split('.').map(Number), r = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((p[i] || 0) !== (r[i] || 0)) return (p[i] || 0) < (r[i] || 0);
  return false;
};
export function hints(x, m, newest) {
  const out = [];
  if (x.msg) out.push(`Plugin đang báo: ${x.msg}`);
  if (x.why === 'khong') out.push(`Khách đã xem câu "${x.seen}" nhưng chưa được. Nên hỏi khách đang kẹt ở bước nào và xin ảnh chụp cửa sổ.`);
  if (x.version && newest && older(x.version, newest)) out.push(`Máy đang dùng bản ${x.version}, bản mới nhất là ${newest}. Mời khách cập nhật trước.`);
  if (m?.status === 'wait') out.push('Máy này đang chờ duyệt key.');
  if (m?.status === 'stopped') out.push('Key của máy này đã bị dừng.');
  if (m?.status === 'ok' && expired(m)) out.push(`Key của máy này đã hết hạn ngày ${m.until.split('-').reverse().join('/')}.`);
  if (x.near.length) out.push(`Câu có sẵn gần nhất: ${x.near.map((n) => `"${n}"`).join(', ')}. Nếu đúng ý, dùng lại câu đó.`);
  if (!out.length) out.push('Chưa có dấu hiệu lỗi nào từ máy này. Bấm Chép để hỏi Claude, rồi dán câu trả lời vào đây.');
  return out;
}

export const listAsks = (all, machines, newest) =>
  Object.entries(all).map(([id, x]) => {
    const who = Object.entries(x.who).sort((a, b) => b[1].localeCompare(a[1])).map(([machine]) => {
      const m = machines[machine];
      return { machine, name: m?.name || '', phone: m?.phone || '' };
    });
    return { id, ...x, who, hints: hints(x, machines[who[0]?.machine], newest) };
  });

// answer: lời trả lời; forAll: đưa vào trợ lý của mọi máy, dưới tên câu hỏi do người quản lý xem lại
export function reply(all, id, b) {
  const x = Object.hasOwn(all, id) ? all[id] : null;
  const answer = text(b.answer, 1500);
  const title = line(b.title, 160);
  if (!x || !answer || (b.forAll && !title)) return false;
  Object.assign(x, { answer, done: new Date().toISOString(), all: b.forAll ? title : '' });
  return true;
}

// Phần gửi về plugin: trả lời riêng cho máy hỏi, và câu dùng chung. Không kèm tên hay máy của ai.
export function answersFor(all, machine) {
  const list = Object.entries(all).filter(([, x]) => x.answer);
  return {
    mine: list.filter(([, x]) => Object.hasOwn(x.who, machine)).sort((a, b) => b[1].done.localeCompare(a[1].done)).slice(0, 10).map(([id, x]) => ({ id, q: x.q, a: x.answer, at: x.done })),
    shared: list.filter(([, x]) => x.all).slice(-200).map(([id, x]) => ({ id, q: x.all, k: flat(x.q), a: x.answer })),
  };
}

// Tin báo đi qua dịch vụ ngoài: bỏ số điện thoại, email và key nếu khách gõ vào câu hỏi
export const forNotice = (q) => q.replace(/[^\s@]+@[^\s@]+/g, '(email)').replace(/1001[.-]\S{8,}/g, '(key)').replace(/\+?\d[\d\s.-]{7,}\d/g, '(số)').slice(0, 140);
