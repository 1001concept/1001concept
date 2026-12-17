// Phần chạy nền của app quản lý: chỉ nhận thông báo và mở trang khi bấm. Không lưu gì vào bộ nhớ đệm.
import { ready } from '@/lib/key-server';

export const dynamic = 'force-dynamic';

const SW = `
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let m={};try{m=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(m.title||'Duyệt key 1001',{body:m.body||'',icon:'/images/app/key-192.png',badge:'/images/app/key-badge.png',lang:'vi'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const open=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>new URL(c.url).pathname==='/quan-ly-key');
    return open?open.focus():self.clients.openWindow('/quan-ly-key');
  })());
});
`;

export async function GET() {
  if (!ready()) return new Response('Not found', { status: 404 });
  return new Response(SW, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/quan-ly-key' },
  });
}
