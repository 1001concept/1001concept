'use client';

// Đếm một lượt xem trang: mỗi trình duyệt, mỗi trang, mỗi ngày tính một lần.
import { useEffect } from 'react';
import { source } from './Next';

const KEEP = 'xem1001';
export function Xem({ id }) {
  useEffect(() => {
    try {
      const day = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
      const k = JSON.parse(localStorage.getItem(KEEP) || 'null');
      const ids = k?.day === day ? k.ids : [];
      if (ids.includes(id)) return;
      localStorage.setItem(KEEP, JSON.stringify({ day, ids: [...ids, id] }));
      fetch('/api/key/xem', { method: 'POST', body: JSON.stringify({ id, nguon: source() }), keepalive: true }).catch(() => {});
    } catch {}
  }, [id]);
  return null;
}
