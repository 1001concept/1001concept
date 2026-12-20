import { site } from '@/content/site';
import s from './tai.module.css';

// Cột nút liên hệ nổi bên phải: TikTok, Facebook, WhatsApp, Zalo
const NAMES = { tiktok: 'TikTok', facebook: 'Facebook', whatsapp: 'WhatsApp', zalo: 'Zalo' };
export function Dock({ t, zalo, out }) {
  const items = [
    ['tiktok', site.personal?.tiktok, <path key="i" fill="currentColor" d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.1c-1.5 0-2.9-.5-4-1.3v6.2c0 3.4-2.7 5.8-5.8 5.8S5 18.2 5 15c0-3.3 2.9-5.9 6.3-5.5v3.2c-1.5-.4-3.1.6-3.1 2.3 0 1.4 1.1 2.5 2.5 2.5s2.6-1 2.6-2.6V3h3.3Z" />],
    ['facebook', site.personal?.facebook, <path key="i" fill="currentColor" d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v1.9H8v3.2h2.6v9.8H14v-9.8h2.7l.4-3.2H14Z" />],
    ['whatsapp', site.whatsapp && `https://wa.me/${site.whatsapp}`, <g key="i"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path fill="currentColor" d="M9.2 7.8c.3 0 .5 0 .7.5l.8 1.9c.1.2 0 .5-.1.7l-.6.7c.6 1.2 1.7 2.2 2.9 2.8l.7-.8c.2-.2.4-.3.7-.2l1.9.9c.3.1.4.3.4.6 0 1.1-.9 2-2.1 2-3.5-.3-6.4-3.2-6.7-6.7 0-1.2.8-2.2 1.4-2.4Z" /></g>],
    ['zalo', zalo, null],
  ].filter((x) => x[1]);
  return (
    <nav className={s.dock} aria-label={t.dock.label}>
      {items.map(([k, href, icon]) => (
        <a key={k} href={href} aria-label={t.dock[k]} {...out}>
          {icon ? <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg> : <i aria-hidden="true">Zalo</i>}
          <span className={s.tip} aria-hidden="true">{NAMES[k]}</span>
        </a>
      ))}
    </nav>
  );
}

