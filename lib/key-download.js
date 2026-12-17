// Bộ cài plugin cho nhân viên: lấy bản mới nhất trong KEY_DATA_DIR/tai (không nằm trong git vì quá lớn).
import { createHash, timingSafeEqual } from 'node:crypto';
import { readdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { dataDir } from './key-server';

const env = process.env;
const FILE = /^1001_AI_Render_(\d+)\.(\d+)\.(\d+)\.(zip|rbz)$/;
export const downloadReady = () => Boolean(env.KEY_DATA_DIR && (env.KEY_DOWNLOAD_CODE || '').length >= 8);

const sum = (v) => createHash('sha256').update(v).digest();
export const codeOk = (v) => typeof v === 'string' && v.length < 100 && timingSafeEqual(sum(v.trim()), sum(env.KEY_DOWNLOAD_CODE));

// Không đọc được thư mục thì ghi vào nhật ký máy chủ, trang vẫn mở
const report = (dir) => (e) => (console.error(`[tai-plugin] ${e.code} ${dir} (cwd ${process.cwd()}, home ${homedir()})`), []);

// { zip: {name, version, path, size}, rbz: {...} }, loại nào chưa có thì thiếu
export async function newest() {
  const dir = path.join(dataDir(), 'tai');
  const found = {};
  for (const name of await readdir(dir).catch(report(dir))) {
    const m = FILE.exec(name);
    if (!m) continue;
    const rank = m[1] * 1e6 + m[2] * 1e3 + +m[3];
    if (rank >= (found[m[4]]?.rank ?? -1)) found[m[4]] = { name, rank, version: m.slice(1, 4).join('.'), path: path.join(dir, name) };
  }
  for (const f of Object.values(found)) f.size = (await stat(f.path)).size;
  return found;
}
