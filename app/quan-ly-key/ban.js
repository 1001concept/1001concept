// Dấu nhận biết bản đang chạy của app Duyệt key: đổi mã hay giao diện là dấu đổi theo.
// Trang mang dấu lúc mở, máy chủ trả dấu mới nhất kèm danh sách; lệch nhau thì app tự tải lại.
import { createHash } from 'node:crypto';
import { JS } from './client';
import { CSS } from './css';

export const BAN = createHash('sha256').update(JS).update(CSS).digest('hex').slice(0, 12);
