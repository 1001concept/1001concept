// Bộ cài plugin: lấy bản mới nhất trong KEY_DATA_DIR/tai (không nằm trong git vì quá lớn).
import { readFile, readdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { dataDir } from './key-server';

const env = process.env;
// 1001_AI_Render_x.y.z.zip|rbz là 1001 AI Render; 1001_Door_x.y.z.rbz và 1001_Moulding_x.y.z.rbz là plugin riêng (khóa 'door', 'moulding')
const FILE = /^1001_(AI_Render|Door|Moulding)_(\d+)\.(\d+)\.(\d+)\.(zip|rbz)$/;
export const downloadReady = () => Boolean(env.KEY_DATA_DIR);

// Không đọc được thư mục thì ghi vào nhật ký máy chủ, trang vẫn mở
const report = (dir) => (e) => (console.error(`[tai-plugin] ${e.code} ${dir} (cwd ${process.cwd()}, home ${homedir()})`), []);

// { zip: {name, version, path, size}, rbz: {...} }, loại nào chưa có thì thiếu
export async function newest() {
  const dir = path.join(dataDir(), 'tai');
  const found = {};
  for (const name of await readdir(dir).catch(report(dir))) {
    const m = FILE.exec(name);
    if (!m) continue;
    const kind = m[1] === 'AI_Render' ? m[5] : m[1].toLowerCase();
    const rank = m[2] * 1e6 + m[3] * 1e3 + +m[4];
    if (rank >= (found[kind]?.rank ?? -1)) found[kind] = { name, rank, version: m.slice(2, 5).join('.'), path: path.join(dir, name) };
  }
  for (const f of Object.values(found)) f.size = (await stat(f.path)).size;
  return found;
}

// Ghi chú từng bản (tùy chọn): KEY_DATA_DIR/tai/cap-nhat.json, ví dụ {"1.4.3": {"full": true, "note": "Thêm Xóa vật thể"}}.
// full: true = bản này đổi cả bộ cài (mô hình, gflow...), máy phải tải bộ cài đầy đủ; không ghi thì coi là chỉ đổi mã plugin.
export async function manifest() {
  try {
    const all = JSON.parse(await readFile(path.join(dataDir(), 'tai', 'cap-nhat.json'), 'utf8'));
    return all && typeof all === 'object' ? all : {};
  } catch {
    return {};
  }
}
