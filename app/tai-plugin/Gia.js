'use client';

import { useEffect, useRef, useState } from 'react';

// Bảng giá 1001 AI Render Pro: ẩn cho tới khi khách bấm Xem chi tiết ở thẻ 1001 AI Render (#tai) hoặc mở link #gia.
export function Gia({ className, children }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const look = () => ['#tai', '#gia'].includes(location.hash) && setOpen(true);
    look();
    addEventListener('hashchange', look);
    return () => removeEventListener('hashchange', look);
  }, []);
  // lúc trình duyệt nhảy tới #gia thì mục này còn ẩn, nên cuộn lại khi đã hiện
  useEffect(() => {
    if (open && location.hash === '#gia') box.current.scrollIntoView();
  }, [open]);
  return <section ref={box} className={className} id="gia" hidden={!open}>{children}</section>;
}
