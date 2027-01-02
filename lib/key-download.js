// Bộ cài plugin: lấy bản mới nhất trong KEY_DATA_DIR/tai (không nằm trong git vì quá lớn).
import { readFile, readdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { dataDir } from './key-server';

const env = process.env;
// 1001_AI_Render_x.y.z.zip|rbz là 1001 AI Render; 1001_Door và 1001_Moulding ở đây là bản cũ còn hỏi key
const FILE = /^1001_(AI_Render|Door|Moulding)_(\d+)\.(\d+)\.(\d+)\.(zip|rbz)$/;
// Plugin miễn phí đi kèm mã nguồn (nhẹ), không phải tải lên máy chủ: bo-cai-mien-phi/1001SMARTLED_x.y.z.rbz, 1001_SmartCeiling_..., 1001_SmartTile_..., 1001_UVMap_..., 1001_SMAX2SU_..., 1001CAD2SU_..., 1001_Door_..., 1001_Moulding_...
const FREE_FILE = /^1001_?(SMARTLED|SmartCeiling|SmartTile|UVMap|SMAX2SU|CAD2SU|Door|Moulding)_(\d+)\.(\d+)\.(\d+)\.rbz$/;
const FREE_KIND = { SMARTLED: 'led', SmartCeiling: 'ceiling', SmartTile: 'tile', UVMap: 'uvmap', SMAX2SU: 'smax', CAD2SU: 'cad', Door: 'door', Moulding: 'moulding' };
export const downloadReady = () => Boolean(env.KEY_DATA_DIR);

// Không đọc được thư mục thì ghi vào nhật ký máy chủ, trang vẫn mở
const report = (dir) => (e) => (console.error(`[tai-plugin] ${e.code} ${dir} (cwd ${process.cwd()}, home ${homedir()})`), []);

// { zip: {name, version, path, size}, rbz: {...} }, loại nào chưa có thì thiếu
export async function newest() {
  const found = {};
  const add = (dir, name, kind, m) => {
    const rank = m[2] * 1e6 + m[3] * 1e3 + +m[4];
    if (rank >= (found[kind]?.rank ?? -1)) found[kind] = { name, rank, version: m.slice(2, 5).join('.'), path: path.join(dir, name) };
  };
  const dir = path.join(dataDir(), 'tai');
  for (const name of await readdir(dir).catch(report(dir))) {
    const m = FILE.exec(name);
    if (m) add(dir, name, m[1] === 'AI_Render' ? m[5] : m[1].toLowerCase(), m);
  }
  const free = path.join(process.cwd(), 'bo-cai-mien-phi');
  for (const name of await readdir(free).catch(report(free))) {
    const m = FREE_FILE.exec(name);
    if (m) add(free, name, FREE_KIND[m[1]], m);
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
