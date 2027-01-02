// Hệ thống duyệt key cho plugin 1001 AI Render: lưu danh sách, ký key, đăng nhập quản lý.
// Thiếu biến môi trường thì mọi đường dẫn liên quan trả 503, phần còn lại của website không ảnh hưởng.
import { createHash, createHmac, randomBytes, sign, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

export const LEASE_DAYS = 7; // key cấp cho plugin chỉ sống 7 ngày, plugin tự xin lại khi có mạng
export const TERMS = [3, 7, 30, 90, 182, 365, 0]; // 0 = không hạn
const MAX_PENDING = 300;
const SESSION_HOURS = 24 * 7;

const env = process.env;
// '~/ten-thu-muc' là thư mục gốc của tài khoản hosting, nằm ngoài thư mục website
// Trên Hostinger, thư mục gốc của tiến trình có thể khác thư mục gốc của tài khoản: ưu tiên phần đứng trước /domains/.
const home = () => /^(\/.+?)\/domains\//.exec(process.cwd())?.[1] || homedir();
export const dataDir = () => (env.KEY_DATA_DIR || '').replace(/^~(?=\/)/, home());
export const ready = () => Boolean(env.KEY_SIGN_PRIVATE && env.KEY_DATA_DIR && (env.KEY_ADMIN_PASSWORD || '').length >= 12);

export const json = (status, body, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

// ── Ngày theo giờ Việt Nam ──
export const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
export const plusDays = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);

// ── Danh sách máy: một file JSON ngoài thư mục website, để deploy lại không mất ──
const g = (globalThis.__key1001 ??= { queue: Promise.resolve(), hits: new Map() });
// 'may' = máy xin key, 'nguoi' = người đã tải bộ cài (theo số điện thoại), 'don' = đơn mua, 'ngan-hang' = tài khoản nhận tiền
const file = (which) => path.join(dataDir(), `${which}.json`);

export async function readAll(which = 'may') {
  try {
    return JSON.parse(await readFile(file(which), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw e; // file hỏng thì báo lỗi, không được coi như danh sách trống rồi ghi đè
  }
}

// Sao lưu: lần sửa đầu tiên mỗi ngày cất lại danh sách trước khi sửa vào sao-luu/, giữ 60 ngày.
// Lỗi sao lưu không được chặn việc duyệt key.
const KEEP_DAYS = 60;
async function snapshot(which, before) {
  try {
    const dir = path.join(dataDir(), 'sao-luu');
    const name = path.join(dir, `${today()}-${which}.json`);
    await mkdir(dir, { recursive: true });
    await writeFile(name, before, { flag: 'wx' }).catch((e) => { if (e.code !== 'EEXIST') throw e; });
    const old = plusDays(today(), -KEEP_DAYS);
    for (const f of await readdir(dir)) if (/^\d{4}-\d\d-\d\d-/.test(f) && f.slice(0, 10) < old) await unlink(path.join(dir, f));
  } catch (e) {
    console.error(`[key-backup] ${e.code || e.message}`);
  }
}

// Sửa danh sách lần lượt từng yêu cầu; ghi file tạm rồi đổi tên để mất điện giữa chừng không hỏng.
export function change(work, which = 'may') {
  const run = g.queue.then(async () => {
    const all = await readAll(which);
    const before = JSON.stringify(all);
    const out = work(all);
    const after = JSON.stringify(all);
    if (after !== before) {
      await mkdir(dataDir(), { recursive: true });
      await snapshot(which, before);
      const tmp = `${file(which)}.${randomBytes(4).toString('hex')}.tmp`;
      await writeFile(tmp, after);
      await rename(tmp, file(which));
    }
    return out;
  });
  g.queue = run.catch(() => {});
  return run;
}

// ── Dữ liệu vào ──
// Mã máy 'ABCDE-12345' là của 1001 AI Render; 'door:ABCDE-12345' là cùng máy đó xin key cho 1001 Door.
// Plugin có key riêng (ngoài 1001 AI Render): id dùng trong mã máy, tên hiển thị. Thêm plugin mới: thêm một dòng.
export const PLUGINS = { door: '1001 Door', moulding: '1001 Moulding' };
// Plugin không dùng key (miễn phí, hoặc bán trả một lần: xem PAID trong don-hang.js): vẫn ghi người tải và báo, nhưng không có key. Bộ cài nằm trong bo-cai-mien-phi/ của mã nguồn.
// Door (trước 1.2.0) và Moulding (trước 1.3.0) còn hỏi key: vẫn giữ trong PLUGINS để máy cũ được tự cấp key, xem letIn.
export const FREE = { door: '1001 Door', moulding: '1001 Moulding', led: '1001SMARTLED', ceiling: '1001 SmartCeiling', tile: '1001 SmartTile', uvmap: '1001 UV Map', smax: '1001 SMAX2SU', cad: '1001CAD2SU' };
export const pluginOf = (machine) => /^([a-z]+):/.exec(machine)?.[1] || null; // null = 1001 AI Render
export function cleanMachine(v) {
  const m = /^(?:([a-z]+):)?([0-9A-Fa-f]{5}-[0-9A-Fa-f]{5})$/.exec(String(v ?? ''));
  if (!m || (m[1] && !Object.hasOwn(PLUGINS, m[1]))) return null;
  return (m[1] ? `${m[1]}:` : '') + m[2].toUpperCase();
}
export const cleanName = (v) =>
  String(v ?? '').normalize('NFC').replace(/[|\p{C}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50);
// 0912 345 678, 84912345678, +84 912.345.678 đều về 0912345678; số nước ngoài giữ dạng +...
export function cleanPhone(v) {
  const t = String(v ?? '').replace(/[\s.()-]/g, '').replace(/^(\+|00)?84(?=\d{9}$)/, '0');
  return /^(0\d{9}|\+[1-9]\d{7,14})$/.test(t) ? t : null;
}
export function cleanEmail(v) {
  const t = String(v ?? '').trim().toLowerCase();
  return t.length <= 100 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(t) ? t : null;
}

// ── Trạng thái thật của một máy ──
export const expired = (m) => Boolean(m.until) && m.until < today();

// Key = 1001.<...>: nội dung "2|mã máy|hạn kiểm tra|ngày cấp|hết gói (trống = không hạn)|tên", ký ECDSA P-256 giống key cấp tay
export function leaseKey(machine, m) {
  const now = today();
  const lease = plusDays(now, LEASE_DAYS);
  const till = m.until && m.until < lease ? m.until : lease;
  // Plugin khác AI Render: '3|<plugin>|mã máy|...' để key của các plugin không dùng lẫn cho nhau
  const plugin = pluginOf(machine);
  const parts = plugin ? ['3', plugin, machine.slice(plugin.length + 1), till, now, m.until, m.name] : ['2', machine, till, now, m.until, m.name];
  return signKey(parts);
}
// Plugin bán trả một lần: key gắn với một máy, không có hạn. Đơn bị bỏ xác nhận hay đổi máy thì plugin tự biết khi hỏi lại.
export const boughtKey = (plugin, machine, name) => signKey(['3', plugin, machine, '', today(), '', name]);
function signKey(parts) {
  const body = Buffer.from(parts.join('|'), 'utf8');
  const key = Buffer.from(env.KEY_SIGN_PRIVATE, 'base64').toString('utf8');
  return `1001.${body.toString('base64url')}.${sign('sha256', body, { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}

export function askFor(all, machine, name, phone) {
  const m = all[machine];
  if (m && (m.status === 'stopped' || (m.status === 'ok' && !expired(m)))) return m;
  if (!m && Object.values(all).filter((x) => x.status === 'wait').length >= MAX_PENDING) return null;
  all[machine] = { ...m, name, phone, status: 'wait', asked: m?.status === 'wait' ? m.asked : new Date().toISOString() };
  return { ...all[machine], fresh: m?.status !== 'wait' };
}

// Plugin đã miễn phí: bản cũ hỏi key thì cho luôn, không hạn. Máy đã bị từ chối hay thu hồi bằng tay thì giữ nguyên.
export const isFree = (machine) => Object.hasOwn(FREE, pluginOf(machine) ?? '');
export const needsLetIn = (m) => m.status === 'wait' || (m.status === 'ok' && expired(m));
export function letIn(all, machine) {
  const m = all[machine];
  if (m && needsLetIn(m)) Object.assign(m, { status: 'ok', until: '', approved: new Date().toISOString() });
  return m;
}

// ── Chống gọi dồn dập. Nhiều người chung một mạng công ty nên mức theo địa chỉ để rộng. ──
export const ipOf = (req) =>
  (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';

export function allow(name, limit, windowMs) {
  const now = Date.now();
  const list = (g.hits.get(name) || []).filter((t) => now - t < windowMs);
  const good = list.length < limit;
  if (good) list.push(now);
  g.hits.set(name, list);
  if (g.hits.size > 5000) for (const [k, v] of g.hits) if (!v.some((t) => now - t < 36e5)) g.hits.delete(k);
  return good;
}

// ── Đăng nhập quản lý ──
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
export const passwordOk = (p) => typeof p === 'string' && p.length < 200 && same(p, env.KEY_ADMIN_PASSWORD);
// Khóa phiên sinh từ mật khẩu và khóa ký: đổi mật khẩu là mọi phiên cũ hết hiệu lực
const mac = (t) => createHmac('sha256', `${env.KEY_ADMIN_PASSWORD}|${env.KEY_SIGN_PRIVATE}`).update(`phien|${t}`).digest('base64url');
const COOKIE = 'key1001';

export function sessionCookie(req, off = false) {
  const until = String(Date.now() + SESSION_HOURS * 36e5);
  const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${off ? '' : `${until}.${mac(until)}`}; Path=/api/key; HttpOnly; SameSite=Strict${secure}; Max-Age=${off ? 0 : SESSION_HOURS * 3600}`;
}

export function signedIn(req) {
  const [until, sig] = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1]?.split('.') ?? [];
  return Boolean(until && sig) && same(sig, mac(until)) && Number(until) > Date.now();
}
