// Phễu bán plugin: hôm nay nên nhắn ai, soạn sẵn tin gì, và mỗi nguồn (?nguon=...) ra bao nhiêu lượt tải, đơn trả tiền.
// Chỉ đọc danh sách có sẵn rồi tính. Không tự gửi tin: chủ bấm trong app Duyệt key, chép tin và tự gửi qua Zalo.
// KEY_DATA_DIR/cham.json: { '<mã việc>': { at, phone } } là việc đã nhắn, { 'stop|<số>': { at, phone } } là người không muốn nhận tin.
import { FREE, expired, plusDays, today } from './key-server';
import { onTrial } from './qua';
import { PAID } from './don-hang';

const NGHI = 5; // đã nhắn một người thì chừng này ngày sau mới gợi ý lại, trừ đơn đang dở
const GIU = 90; // giữ dấu đã nhắn chừng này ngày
const NGAY = 864e5;
const AIR = '1001 AI Render';
export const LEADS = ['don', 'het', 'thu', 'pro', 'moi', 'cheo']; // thứ tự ưu tiên khi một người hợp nhiều việc

const ngayVN = (iso) => new Date(Date.parse(iso) + 7 * 36e5).toISOString().slice(0, 10);
const cach = (iso) => Math.round((Date.parse(today()) - Date.parse(ngayVN(iso))) / NGAY); // số ngày đã qua
// 'fb-smarttile', 'zalo', 'nhom-a': chữ thường, số, gạch nối
export const cleanSource = (v) => { const t = String(v ?? '').toLowerCase(); return /^[a-z0-9][a-z0-9-]{1,23}$/.test(t) ? t : undefined; };
// Việt gọi tên cuối, Anh gọi tên đầu. Khách gõ NAM hay nam đều thành Nam.
const goi = (name, lang) => { const t = String(name || '').trim().split(/\s+/).at(lang === 'en' ? 0 : -1); return t === t.toUpperCase() || t === t.toLowerCase() ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : t; };
export const cleanLead = (v) => (typeof v === 'string' && /^(don|het|thu|pro|moi|cheo)\|[0-9+]{8,16}\|[\w-]{1,20}$/.test(v) ? v : null);

// Tin tiếng Việt xưng em. Chữ 'anh/chị' được app Duyệt key đổi khi chủ bấm Anh hoặc Chị.
const TIN = {
  don: {
    vi: (n, x) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Em thấy anh/chị có đặt ${x.ten} mà chưa thanh toán, không biết anh/chị có vướng chỗ nào không ạ? Cần gì anh/chị cứ nhắn em, em hỗ trợ nhé.`,
    en: (n, x) => `Hi ${n}, this is Hieu from 1001Studio. Your order ${x.code} (${x.ten}) has no payment yet. Did you get stuck somewhere? You can reopen it in ${x.pro ? 'the Pro window of the plugin' : 'the plugin page on the same computer'}. If you changed your mind, just ignore this message.`,
  },
  het: {
    vi: (n) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Anh/chị vừa dùng thử xong bản Pro của ${AIR}, anh/chị thấy dùng có ổn không ạ? Chỗ nào chưa ưng anh/chị cứ nói thẳng để em sửa nhé.`,
    en: (n) => `Hi ${n}, this is Hieu from 1001Studio. Your 3-day Pro trial of ${AIR} has ended. What worked for you, and what did not? Classic keeps working as usual. To continue with Pro, open the Pro window in the plugin, and message me if you need help.`,
  },
  thu: {
    vi: (n) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Bản dùng thử Pro của anh/chị sắp hết rồi, anh/chị đã thử Đồng bộ góc với Đổi vật thể chưa ạ? Nếu chưa rõ cách dùng thì anh/chị gửi em ảnh màn hình, em chỉ cho nhanh ạ.`,
    en: (n) => `Hi ${n}, this is Hieu from 1001Studio. Your Pro trial is about to end. Have you tried view matching and object swap yet? They help most when a client asks for another view or a different sofa. Send me a screenshot if you want a quick hand.`,
  },
  pro: {
    vi: (n, x) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Bản Pro ${AIR} của anh/chị ${x.het ? 'đã hết hạn' : 'dùng được đến hết'} ngày ${x.ngay}. Anh/chị muốn dùng tiếp thì mở cửa sổ Pro trong plugin là gia hạn được ạ${x.het ? '' : ', số ngày còn lại vẫn được cộng dồn'}. Thời gian qua có gì chưa ổn, anh/chị nói em sửa nhé.`,
    en: (n, x) => `Hi ${n}, this is Hieu from 1001Studio. Your ${AIR} Pro ${x.het ? 'ended' : 'runs until the end of'} ${x.ngay}. You can renew in the Pro window of the plugin${x.het ? '' : ', and the remaining days are kept'}. If anything bothered you this month, tell me and I will look into it.`,
  },
  moi: {
    vi: (n) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Mấy hôm trước anh/chị có tải ${AIR}, không biết anh/chị đã render được tấm nào chưa ạ? Vướng bước nào anh/chị chụp màn hình gửi em, em chỉ cho ạ.`,
    en: (n) => `Hi ${n}, this is Hieu from 1001Studio. You downloaded ${AIR} a few days ago. Have you rendered an image yet? If you are stuck, send me a screenshot and I will help.`,
  },
  cheo: {
    vi: (n, x) => `Dạ em chào anh/chị ${n}, em là Hiếu bên 1001Studio ạ. Anh/chị dùng ${x.ten} thấy ổn không ạ? Bên em còn có ${AIR}, render luôn góc đang mở trong SketchUp, bản Classic miễn phí. Anh/chị thử xem có hợp không nhé: https://1001concept.com/tai-plugin?nguon=zalo`,
    en: (n, x) => `Hi ${n}, this is Hieu from 1001Studio. How is ${x.ten} working for you? We also make ${AIR}, which renders the view open in SketchUp. Classic is free: https://1001concept.com/tai-plugin?lang=en&nguon=zalo`,
  },
};

const tenCua = (plugin) => (plugin === 'pro' ? `${AIR} Pro` : FREE[plugin] || plugin);
// Máy của 1001 AI Render, không tính máy bị dừng
const mayAir = (may) => Object.entries(may).filter(([k, m]) => !k.includes(':') && m.phone && m.status !== 'stopped');

export function leads(may, nguoi, don, cham) {
  const out = new Map(); // mỗi người một việc
  const add = (loai, phone, name, moc, at, x = {}, lang = phone.startsWith('+') ? 'en' : 'vi') => {
    if (out.has(phone)) return;
    const id = `${loai}|${phone}|${moc}`;
    if (cleanLead(id)) out.set(phone, { id, loai, phone, name, at, ten: x.ten || AIR, code: x.code, tin: TIN[loai][lang](goi(name, lang), x) });
  };
  const orders = Object.entries(don);
  const daTra = (phone, plugin) => orders.some(([, o]) => o.phone === phone && o.plugin === plugin && (o.paid || o.said));

  // đơn đặt hơn 2 giờ, chưa báo chuyển tiền, trong 7 ngày. Mới nhất lên trước.
  for (const [code, o] of orders.sort((a, b) => b[1].at.localeCompare(a[1].at))) {
    const gio = (Date.now() - Date.parse(o.at)) / 36e5;
    if (o.phone && !o.paid && !o.said && gio >= 2 && gio <= 168 && !daTra(o.phone, o.plugin)) add('don', o.phone, o.name, code, o.at, { code, ten: tenCua(o.plugin), pro: o.plugin === 'pro' && !o.web }, o.lang);
  }
  const air = mayAir(may);
  for (const [, m] of air) {
    if (!m.until) continue;
    const con = Math.round((Date.parse(m.until) - Date.parse(today())) / NGAY); // âm là đã hết
    if (onTrial(m)) {
      if (con < 0 && con >= -7) add('het', m.phone, m.name, m.until, m.until);
      if (con === 0 || con === 1) add('thu', m.phone, m.name, m.until, m.until);
    } else if (m.pro && con <= 3 && con >= -7) add('pro', m.phone, m.name, m.until, m.until, { het: expired(m), ngay: m.until.split('-').reverse().join('/') });
  }
  const coMay = new Set(air.map(([, m]) => m.phone));
  for (const [phone, p] of Object.entries(nguoi)) {
    const d = cach(p.first || p.last);
    if (d < 2 || d > 7) continue;
    if (p.version) { if (!coMay.has(phone)) add('moi', phone, p.name, ngayVN(p.first || p.last), p.first || p.last); continue; }
    // chỉ giới thiệu plugin khác cho người tải từ khi trang tải nói rõ việc này
    const own = Object.keys(FREE).find((id) => p[id]);
    if (own && p.hen) add('cheo', phone, p.name, ngayVN(p.first || p.last), p.first || p.last, { ten: FREE[own] });
  }

  const nghi = plusDays(today(), -NGHI);
  const gan = new Set(Object.values(cham).filter((c) => ngayVN(c.at) > nghi).map((c) => c.phone));
  const can = [...out.values()].filter((l) => !cham[l.id] && !cham[`stop|${l.phone}`] && (l.loai === 'don' || !gan.has(l.phone)));
  const xong = Object.entries(cham).filter(([id, c]) => cleanLead(id) && c.name).map(([id, c]) => ({ id, loai: id.split('|')[0], phone: c.phone, name: c.name, at: c.at, done: c.at, tin: '', stop: Boolean(cham[`stop|${c.phone}`]) }));
  return [...can.sort((a, b) => LEADS.indexOf(a.loai) - LEADS.indexOf(b.loai) || b.at.localeCompare(a.at)), ...xong];
}

// Đánh dấu: 'done' đã nhắn, 'undo' bỏ dấu, 'stop' đừng gợi ý người này nữa
export function mark(cham, id, what, name) {
  const phone = id.split('|')[1];
  const old = Date.now() - GIU * NGAY;
  for (const [k, c] of Object.entries(cham)) if (!k.startsWith('stop|') && Date.parse(c.at) < old) delete cham[k];
  if (what === 'undo') { delete cham[id]; delete cham[`stop|${phone}`]; return; }
  const at = new Date().toISOString();
  cham[id] = { at, phone, name };
  if (what === 'stop') cham[`stop|${phone}`] = { at, phone };
}

// Con số 30 ngày. Đơn từ web có nguồn riêng, đơn Pro đặt trong plugin thì lấy nguồn của người tải cùng số điện thoại.
export function funnel(may, nguoi, don) {
  const tu = plusDays(today(), -30);
  const moi = (iso) => iso && ngayVN(iso) > tu;
  const tai = Object.values(nguoi).filter((p) => moi(p.first));
  const dat = Object.values(don).filter((o) => moi(o.at));
  const tra = Object.values(don).filter((o) => moi(o.paid));
  const nguon = {};
  const dem = (k, muc) => { (nguon[k || ''] ??= { tai: 0, tra: 0 })[muc]++; };
  for (const p of tai) dem(p.nguon, 'tai');
  for (const o of tra) dem(o.nguon || nguoi[o.phone]?.nguon, 'tra');
  return {
    tai: tai.length, thu: mayAir(may).filter(([, m]) => moi(m.trial)).length, don: dat.length, tra: tra.length,
    tien: tra.filter((o) => !o.via).reduce((n, o) => n + (o.amount || 0), 0),
    usd: tra.filter((o) => o.via).reduce((n, o) => n + Number(o.usd || 0), 0),
    nguon: Object.entries(nguon).map(([ten, n]) => ({ ten, ...n })).sort((a, b) => b.tra - a.tra || b.tai - a.tai).slice(0, 12),
  };
}

// ── Báo cáo 7 ngày theo từng plugin ──
// KEY_DATA_DIR/xem.json: { '2027-01-01': { tile: { n: 12, nguon: { 'fb-smarttile': 5 } } } }. 'air' là trang chính, nơi giới thiệu 1001 AI Render.
const GIU_XEM = 90;
export const isPage = (id) => id === 'air' || (typeof id === 'string' && Object.hasOwn(FREE, id));
export function countView(all, id, nguon) {
  const old = plusDays(today(), -GIU_XEM);
  for (const d of Object.keys(all)) if (d < old) delete all[d];
  const p = ((all[today()] ??= {})[id] ??= { n: 0, nguon: {} });
  p.n++;
  // quá nhiều nguồn lạ trong một ngày thì gộp vào "khác"
  if (nguon) { const k = Object.hasOwn(p.nguon, nguon) || Object.keys(p.nguon).length < 40 ? nguon : 'khac'; p.nguon[k] = (p.nguon[k] || 0) + 1; }
}

// 7 ngày tính cả hôm nay. Lượt tải: người tải plugin đó lần đầu. Đơn: đặt trong tuần. Trả tiền: xác nhận trong tuần.
export function week(may, nguoi, don, xem) {
  const den = today(), tu = plusDays(den, -6);
  const trong = (iso) => { const d = iso && ngayVN(iso); return Boolean(d) && d >= tu && d <= den; };
  const ds = Object.fromEntries(['air', ...Object.keys(FREE)].map((id) => [id, { id, ten: FREE[id] || AIR, ban: id === 'air' || Object.hasOwn(PAID, id), xem: 0, tai: 0, dat: 0, tra: 0, tien: 0, usd: 0 }]));
  const nguon = {};
  const dem = (k, muc, n = 1) => { (nguon[k || ''] ??= { xem: 0, tai: 0, tra: 0 })[muc] += n; };
  for (const [ngay, trang] of Object.entries(xem)) {
    if (ngay < tu || ngay > den) continue;
    for (const [id, p] of Object.entries(trang)) {
      if (!ds[id]) continue;
      ds[id].xem += p.n;
      let ro = 0;
      for (const [k, n] of Object.entries(p.nguon)) { dem(k, 'xem', n); ro += n; }
      if (p.n > ro) dem('', 'xem', p.n - ro);
    }
  }
  for (const p of Object.values(nguoi)) {
    // người cũ chưa có ô air: chỉ biết chắc ngày tải đầu tiên nếu họ chưa tải plugin nào khác trước đó
    if (p.version && trong(p.air || p.first)) ds.air.tai++;
    for (const id of Object.keys(FREE)) if (trong(p[id]?.first)) ds[id].tai++;
    if (trong(p.first)) dem(p.nguon, 'tai');
  }
  for (const o of Object.values(don)) {
    const d = ds[o.plugin === 'pro' ? 'air' : o.plugin];
    if (!d) continue;
    if (trong(o.at)) d.dat++;
    if (!trong(o.paid)) continue;
    d.tra++;
    if (o.via) d.usd += Number(o.usd || 0); else d.tien += o.amount || 0;
    dem(o.nguon || nguoi[o.phone]?.nguon, 'tra');
  }
  return {
    tu, den, demTu: Object.keys(xem).sort()[0] || '',
    thu: mayAir(may).filter(([, m]) => trong(m.trial)).length,
    ds: Object.values(ds).sort((a, b) => b.tra - a.tra || b.tien - a.tien || b.tai - a.tai || b.xem - a.xem),
    nguon: Object.entries(nguon).map(([ten, n]) => ({ ten, ...n })).sort((a, b) => b.tra - a.tra || b.tai - a.tai || b.xem - a.xem).slice(0, 20),
  };
}
