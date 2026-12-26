// Góp ý và báo lỗi từ trang /gop-y: lưu trong gop-y.json, ảnh ở thư mục gop-y cùng chỗ. Chỉ người quản lý xem được.
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from './key-server';

export const MAX_IMG = 3;
export const MAX_BYTES = 2e6; // trang đã thu nhỏ ảnh trước khi gửi
const MAX_OPEN = 400;
const KINDS = ['loi', 'them', 'khac'];

const line = (v, n) => String(v ?? '').normalize('NFC').replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const text = (v, n) => String(v ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]/gu, ' ').trim().slice(0, n);
const ver = (v) => String(v ?? '').replace(/[^\d.]/g, '').slice(0, 12);
const file = (id, i) => path.join(dataDir(), 'gop-y', `${id}-${i}.jpg`);
export const cleanId = (v) => (/^[0-9a-f]{12}$/.test(String(v ?? '')) ? String(v) : null);
export const imagePath = (v) => { const m = /^([0-9a-f]{12})-([0-2])$/.exec(String(v ?? '')); return m && file(m[1], m[2]); };

export function cleanIdea(form) {
  const t = text(form.get('text'), 2000);
  if (t.replace(/\s/g, '').length < 5) return null;
  const kind = String(form.get('kind'));
  return { kind: KINDS.includes(kind) ? kind : 'khac', text: t, name: line(form.get('name'), 50), contact: line(form.get('contact'), 80), version: ver(form.get('version')), su: ver(form.get('su')) };
}

// Chỉ nhận JPEG thật, theo các byte đầu, không tin tên file
export async function readImages(form) {
  const list = form.getAll('anh');
  if (list.length > MAX_IMG) return null;
  const out = [];
  for (const f of list) {
    if (typeof f === 'string' || !f.size || f.size > MAX_BYTES) return null;
    const b = Buffer.from(await f.arrayBuffer());
    if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
    out.push(b);
  }
  return out;
}

export const newId = () => randomBytes(6).toString('hex');
export async function saveImages(id, images) {
  if (!images.length) return;
  await mkdir(path.join(dataDir(), 'gop-y'), { recursive: true });
  for (const [i, b] of images.entries()) await writeFile(file(id, i), b);
}
export const dropImages = (id, n) => Promise.all(Array.from({ length: n }, (_, i) => unlink(file(id, i)).catch(() => {})));

export function addIdea(all, id, idea, images) {
  if (Object.values(all).filter((x) => !x.done).length >= MAX_OPEN) return false;
  all[id] = { ...idea, images, at: new Date().toISOString() };
  return true;
}
export const listIdeas = (all) => Object.entries(all).map(([id, x]) => ({ id, ...x }));
