'use client';

import { useEffect, useState } from 'react';

// Video giới thiệu 1001 AI Render: chỉ hiện sau khi khách bấm Xem chi tiết ở thẻ 1001 AI Render (#tai).
export function Phim({ className, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const look = () => location.hash === '#tai' && setOpen(true);
    look();
    addEventListener('hashchange', look);
    return () => removeEventListener('hashchange', look);
  }, []);
  return open ? <section className={className}>{children}</section> : null;
}
