'use client';

// Bước tiếp theo sau khi tải hoặc mua xong, và ghi nhớ khách đến từ link nào (?nguon=fb-smarttile).
import { site } from '@/content/site';
import { PLUGINS } from './plugins';
import { TEXT } from './text';
import s from './tai.module.css';

const KEEP = 'nguon1001';
const DAYS = 30;
// Gọi khi mở trang: có ?nguon= thì nhớ trên máy khách 30 ngày. Trả về nguồn đang nhớ, không có thì ''.
export function source() {
  try {
    const v = (new URLSearchParams(location.search).get('nguon') || '').toLowerCase();
    if (/^[a-z0-9][a-z0-9-]{1,23}$/.test(v)) localStorage.setItem(KEEP, JSON.stringify({ v, t: Date.now() }));
    const k = JSON.parse(localStorage.getItem(KEEP) || 'null');
    return k && Date.now() - k.t < DAYS * 864e5 ? k.v : '';
  } catch { return ''; }
}

// Plugin nên xem tiếp: món hay dùng cùng trong một bản dựng
const THEN = { zip: 'tile', rbz: 'tile', tile: 'ceiling', moulding: 'ceiling', ceiling: 'led', led: 'ceiling', uvmap: 'ceiling', smax: 'uvmap', door: 'moulding', cad: 'tile' };

export function Next({ id, lang }) {
  const t = TEXT[lang].next;
  const p = PLUGINS.find((x) => x.id === THEN[id]);
  return (
    <div className={s.next}>
      <h3>{t.h3}</h3>
      {id === 'zip' && <p>{t.trial}</p>}
      {p && (
        <a className={s.nextCard} href={`${p.detail}?lang=${lang}`} target="_blank" rel="noopener noreferrer">
          <img src={p.img} alt="" width="960" height="600" />
          <span><b>{p.name}</b>{p[lang].text}</span>
        </a>
      )}
      {site.zaloGroup && <a className={s.nextLink} href={site.zaloGroup} target="_blank" rel="noopener noreferrer">{t.group}</a>}
    </div>
  );
}
