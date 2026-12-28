// App Duyệt key, dùng chủ yếu trên điện thoại. Một trang HTML riêng, không dính giao diện website.
import { randomBytes } from 'node:crypto';
import { ready } from '@/lib/key-server';
import { JS } from './client';
import { CSS } from './css';
import { BAN } from './ban';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const mark = (cls = '') => `<img src="/images/logo-mark.webp" alt="" width="441" height="400" class="${cls}">`;
const ICON = {
  close: 'M6 6l12 12M18 6 6 18',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 20 20',
  settings: 'M4 7h9m5 0h2M4 17h2m5 0h9M15.5 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8.5 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4',
  install: 'M7 3.5h10v17H7zM12 7.5v6m-2.5-2.5 2.5 2.5 2.5-2.5',
  bank: 'M3.5 9.5 12 4l8.5 5.5zM5.5 9.5V17m4.3-7.5V17m4.4-7.5V17m4.3-7.5V17M3.5 20h17M4.5 17h15',
  tag: 'M4 12.2V4.5h7.7l8 8-7.7 7.7zM8.2 8.7h.01',
  cup: 'M7 4.5h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3 3 0 0 0 7 10.5M17 6h3v1.5a3 3 0 0 1-3 3M12 14.5V18M8.5 19.5h7',
  link: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7L12 7m2 3a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7L12 17',
  save: 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M4.5 19.5h15',
  out: 'M14 4.5H5v15h9M10 12h10m-3.5-3.5L20 12l-3.5 3.5',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5s1.1-6.1 3.4-8.5Z',
};
// nút đổi ngôn ngữ, ở màn đăng nhập và trong Cài đặt
const LANGS = '<div class="langs" role="group" aria-label="Ngôn ngữ / Language"><button type="button" data-lang="vi" aria-pressed="true">VI</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div>';
const TABS = [
  ['wait', 'Chờ duyệt', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2'],
  ['ok', 'Đang dùng', 'M3.5 5h17v11h-17zM9 20h6M12 16v4m-3-9.5 2 2 4-4'],
  ['off', 'Đã dừng', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM6 6l12 12'],
  ['dl', 'Đã tải', 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M4.5 19.5h15'],
];

const page = (nonce) => `<!DOCTYPE html>
<html lang="vi" data-ban="${BAN}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#262422"><title>Duyệt key 1001</title>
<link rel="manifest" href="/quan-ly-key/manifest.webmanifest" crossorigin="use-credentials"><link rel="apple-touch-icon" href="/images/app/key-180.png"><link rel="icon" href="/images/app/key-192.png">
<meta name="apple-mobile-web-app-title" content="Duyệt key"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style nonce="${nonce}">${CSS}</style></head><body>
<form id="login" class="dark" hidden>${LANGS}${mark()}<h1 data-i="title">Duyệt key</h1>
<label for="pass" data-i="pass">Mật khẩu quản lý</label><input id="pass" type="password" autocomplete="current-password" required>
<button data-i="signin">Đăng nhập</button><p id="lmsg" role="alert"></p></form>
<div id="app" hidden>
<header class="top dark">${mark('mark')}
<div class="line wrap"><span>${mark()}<b data-i="title">Duyệt key</b></span><button id="gear" type="button" class="icon" aria-label="Cài đặt" data-ia="settings">${svg(ICON.settings)}<i id="dot" hidden></i></button></div>
<div id="head" class="wrap"><h1 id="title"></h1><p id="sub"></p></div></header>
<main>
<div id="tip" class="wrap" hidden><div><p data-i="tip">Bật thông báo để biết ngay khi có người xin key.</p><button id="tipgo" type="button" data-i="tipgo">Bật</button></div></div>
<div class="find wrap"><label>${svg(ICON.search)}<input id="q" type="search" placeholder="Tên, số điện thoại" aria-label="Tìm theo tên, số điện thoại, mã máy" data-ip="q" data-ia="qLabel"></label><button id="multi" type="button" hidden></button></div>
<ul id="list" class="wrap"></ul><div id="none" class="wrap" hidden></div></main>
<p id="msg" role="status"></p>
<nav aria-label="Danh sách" data-ia="lists"><div role="tablist">${TABS.map(([t, name, d], i) => `<button type="button" role="tab" data-t="${t}"><span>${svg(d)}${t === 'wait' ? '<i id="badge" hidden></i>' : ''}</span><b data-i="tabs.${i}">${name}</b></button>`).join('')}</div></nav>
<div id="bar" hidden><div class="wrap"><button id="every" type="button"></button><button id="do" type="button" class="cta"></button></div></div>
<dialog id="sheet" aria-labelledby="st"></dialog>
<dialog id="more" aria-labelledby="mt"><div class="sheet"><div class="hd"><h2 id="mt" tabindex="-1" data-i="settings">Cài đặt</h2><button id="close" type="button" class="icon" aria-label="Đóng">${svg(ICON.close)}</button></div>
<button id="bell" type="button" class="opt" role="switch" hidden>${svg(ICON.bell)}<span><b data-i="bell">Thông báo</b><small id="bellnote"></small></span><i class="sw"></i></button><p id="hint" role="status" hidden></p>
<button id="install" type="button" class="opt" hidden>${svg(ICON.install)}<span><b data-i="install">Cài app lên máy này</b><small data-i="installNote">Mở từ màn hình chính như app thường</small></span></button>
<button id="link" type="button" class="opt">${svg(ICON.link)}<span><b data-i="link">Chép link tải</b><small data-i="linkNote">Dán vào nhóm chat để họ tự tải và cài</small></span></button>
<button id="addm" type="button" class="opt">${svg(ICON.link)}<span><b data-i="addm">Thêm máy thủ công</b><small data-i="addmNote">Cho máy chưa xin key được qua website</small></span></button>
<button id="bankb" type="button" class="opt">${svg(ICON.bank)}<span><b data-i="bank">Tài khoản nhận tiền</b><small data-i="bankNote">Dùng cho mã QR ở trang mua plugin</small></span></button>
<button id="ppb" type="button" class="opt">${svg(ICON.bank)}<span><b data-i="pp">PayPal</b><small data-i="ppNote">Cho khách nước ngoài mua plugin trên web</small></span></button>
<button id="uudaib" type="button" class="opt">${svg(ICON.tag)}<span><b data-i="uudai">Mã ưu đãi nhóm</b><small data-i="uudaiNote">Giảm giá tháng đầu cho người có mã</small></span></button>
<button id="bxhb" type="button" class="opt">${svg(ICON.cup)}<span><b data-i="bxh">Bảng xếp hạng Xây tháp</b><small data-i="bxhNote">Top 3 mỗi tháng trong 1001 AI Render</small></span></button>
<button id="backup" type="button" class="opt">${svg(ICON.save)}<span><b data-i="backup">Tải bản sao lưu</b><small id="backupnote" data-i="backupNote">Máy chủ tự sao lưu mỗi ngày, giữ 60 ngày</small></span></button>
<div class="opt langrow">${svg(ICON.globe)}<span><b data-i="lang">Ngôn ngữ</b><small data-i="langNote">Tiếng Việt</small></span>${LANGS}</div>
<button id="out" type="button" class="opt">${svg(ICON.out)}<span><b data-i="out">Đăng xuất</b></span></button></div></dialog>
</div><script nonce="${nonce}">${JS}</script></body></html>`;

export async function GET() {
  if (!ready()) return new Response('Not found', { status: 404 });
  const nonce = randomBytes(16).toString('base64');
  return new Response(page(nonce), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; img-src 'self'; font-src 'self'; manifest-src 'self'; worker-src 'self'`,
    },
  });
}
