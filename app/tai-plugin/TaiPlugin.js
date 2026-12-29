'use client';

import { useEffect, useRef, useState } from 'react';
import s from './tai.module.css';
import { TEXT } from './text';
import { Next, source } from './Next';

const IMG = '/images/plugin/';
// from: ảnh bên trái là khung chụp thẳng từ SketchUp hay ảnh đưa vào bằng nút Nhập ảnh
// tên không gian nằm trong text.js, cùng thứ tự
const SCENES = [
  { file: 'phong-khach-toi', from: 'sketchup' },
  { file: 'phong-khach', from: 'sketchup' },
  { file: 'ho-boi', from: 'imported' },
  { file: 'loi-vao', from: 'imported' },
  { file: 'phong-tam', from: 'imported' },
];

// Kéo để so khung đưa vào với ảnh render, bấm ảnh nhỏ để đổi không gian.
export function Compare({ lang }) {
  const t = TEXT[lang].compare;
  const names = t.scenes;
  const [at, setAt] = useState(100);
  const [pick, setPick] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0])); // chỉ tải ảnh lớn của không gian đã chọn
  const choose = (i) => { setSeen((o) => new Set(o).add(i)); setPick(i); };
  const touched = useRef(false);

  // mở trang: vạch lướt một lần từ khung SketchUp sang ảnh render
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setAt(45);
    let raf;
    const t0 = performance.now() + 500;
    const step = (t) => {
      if (touched.current) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 1500));
      setAt(100 - 55 * (1 - (1 - k) ** 4));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scene = { ...SCENES[pick], name: names[pick], from: t[SCENES[pick].from] };
  return (
    <figure className={s.compare}>
      <div className={s.frame} style={{ '--at': `${at}%` }}>
        {SCENES.map((x, i) => seen.has(i) && (
          <div key={x.file} className={s.pair} data-on={i === pick} aria-hidden={i !== pick}>
            <img src={`${IMG}${x.file}-anh.webp`} alt={t.alt(names[i])} />
            <img className={s.before} src={`${IMG}${x.file}-khung.webp`} alt={t.altFrom(t[x.from], names[i])} />
          </div>
        ))}
        <span className={s.line} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
        </span>
        <span className={s.tagL} data-off={at < 24}>{scene.from}</span>
        <span className={s.tagR} data-off={at > 80}>{t.render}</span>
        <input type="range" min="0" max="100" step="0.5" value={at} aria-label={t.drag}
          onPointerDown={() => { touched.current = true; }}
          onChange={(e) => { touched.current = true; setAt(+e.target.value); }} />
      </div>
      <figcaption>
        <span aria-live="polite">{scene.name}</span>
        <div>
          {SCENES.map((x, i) => (
            <button key={x.file} type="button" aria-label={names[i]} aria-pressed={i === pick} onClick={() => choose(i)}>
              <img src={`${IMG}${x.file}-nho.webp`} alt="" width="144" height="144" />
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

// Kéo vạch so hai ảnh cùng cỡ. files: tên file trong /images/plugin, w h: tỉ lệ ảnh
export function Slide({ files, alts, tags, w, h, drag, start = 50, top }) {
  const [at, setAt] = useState(start);
  return (
    <div className={`${s.frame} ${s.slide} ${top ? s.top2 : ''}`} style={{ '--at': `${at}%`, aspectRatio: `${w} / ${h}` }}>
      <div className={s.pair} data-on="true">
        <img src={`${IMG}${files[1]}.webp`} alt={alts[1]} width={w} height={h} loading="lazy" />
        <img className={s.before} src={`${IMG}${files[0]}.webp`} alt={alts[0]} width={w} height={h} loading="lazy" />
      </div>
      <span className={s.line} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
      </span>
      <span className={s.tagL} data-off={at < 24}>{tags[0]}</span>
      <span className={s.tagR} data-off={at > 76}>{tags[1]}</span>
      <input type="range" min="0" max="100" step="0.5" value={at} aria-label={`${drag}: ${alts[1]}`} onChange={(e) => setAt(+e.target.value)} />
    </div>
  );
}

const VIEWS = ['cua-so-render-144', 'cua-so-chinh-144']; // ảnh cửa sổ plugin, chữ trong text.js. Đổi ảnh thì đổi cả tên file: máy khách giữ ảnh cũ 7 ngày

export function Tool({ lang }) {
  const t = TEXT[lang].tool;
  const [v, setV] = useState(0);
  return (
    <section className={s.tool}>
      <div className={s.toolHead}>
        <h2>{t.h2}</h2>
        <div className={s.pick}>
          {t.views.map(([name, text], i) => (
            <button key={VIEWS[i]} type="button" aria-pressed={i === v} onClick={() => setV(i)}>
              <b>{name}</b>
              <span>{text}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={s.screen}>
        {VIEWS.map((file, i) => (
          <img key={file} src={`${IMG}${file}${lang === 'en' ? '-en' : ''}.webp`} alt={i === v ? t.shot(t.views[i][0]) : ''} width="1920" height="1200" loading="lazy" data-on={i === v} />
        ))}
      </div>
      <dl className={s.more}>
        {t.more.map(([h, d, pro]) => (
          <div key={h}><dt>{h}{pro ? <span>Pro</span> : null}</dt><dd>{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}

const KEEP = 'tai1001';
const size = (mb) => `${mb < 1 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB`;

// mode 'door': bộ cài 1001 Door (một file .rbz); mặc định là bộ cài 1001 AI Render
// anchor: mã khu vực của plugin riêng trên trang (cua, phao, led); free: miễn phí, không nhắc tới key
export function Download({ zip, rbz, own, lang, mode, name, anchor, free }) {
  const isDoor = Boolean(mode); // plugin riêng (door, moulding, led): một file .rbz
  const t = TEXT[lang].dl;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const [kind, setKind] = useState(mode || 'zip');
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [phone, setPhone] = useState(false);
  const [note, setNote] = useState('');
  const [from, setFrom] = useState(''); // khách đến từ link nào
  const box = useRef(null);
  const form = useRef(null);

  useEffect(() => {
    setFrom(source());
    setPhone(/Android|iPhone|iPad/i.test(navigator.userAgent));
    // nút Tải plugin trên thẻ ở đầu trang trỏ tới #tai-bo-cai: mở luôn hộp tải
    const go = () => {
      if (location.hash !== (isDoor ? `#tai-${anchor}` : '#tai-bo-cai') || !box.current) return;
      history.replaceState(null, '', location.pathname + location.search);
      open(mode || 'zip');
    };
    go();
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);

  // Trên điện thoại: gửi link sang máy tính. Không có bảng chia sẻ thì chép link.
  const pass = async () => {
    const to = new URL(location.origin + location.pathname + location.search);
    if (source()) to.searchParams.set('nguon', source()); // máy tính vẫn biết khách đến từ đâu
    const url = to.href;
    if (navigator.share) {
      try { await navigator.share({ title: t.shareTitle, url }); } catch {}
      return;
    }
    const t = document.createElement('textarea');
    t.value = url; t.readOnly = true;
    document.body.append(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    setNote(ok ? t.copied : t.copyFail);
  };

  const open = (k) => {
    setKind(k); setErr({}); setDone(false);
    const f = form.current;
    // nhớ trên máy này để lần sau tải bản mới không phải gõ lại
    try { for (const [n, v] of Object.entries(JSON.parse(localStorage.getItem(KEEP) || '{}'))) if (f.elements[n] && !f.elements[n].value) f.elements[n].value = v; } catch {}
    box.current.showModal();
    box.current.querySelector('h2').focus(); // không để khung viền hiện quanh nút đóng
  };

  const send = async (e) => {
    e.preventDefault();
    const f = form.current;
    const data = new FormData(f);
    data.set('check', '1');
    setErr({}); setBusy(true);
    let r, j;
    try { r = await fetch('/api/key/tai', { method: 'POST', body: data }); j = await r.json(); } catch {}
    setBusy(false);
    if (!j) return setErr({ all: t.offline });
    if (t.need[j.error]) {
      setErr({ [j.error]: t.need[j.error] });
      return setTimeout(() => f.elements[j.error].focus());
    }
    if (!r.ok) return setErr({ all: t.fail[j.error] || t.server });
    try { localStorage.setItem(KEEP, JSON.stringify(Object.fromEntries(['name', 'phone', 'email'].map((n) => [n, f.elements[n].value.trim()])))); } catch {}
    HTMLFormElement.prototype.submit.call(f);
    setDone(true);
  };

  const field = (name, label, props) => (
    <div className={s.field}>
      <label htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} name={name} aria-invalid={Boolean(err[name])} aria-describedby={`e-${name}`} {...props} />
      <small id={`e-${name}`} role="alert">{err[name]}</small>
    </div>
  );

  return (
    <>
      {isDoor ? (!own ? <p className={s.onphone}>{t.fail.no_file}</p> : phone ? (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={pass}>{t.sendLink}</button>
          <p className={s.small} role="status">{note || t.onPhone}</p>
          <button type="button" className={s.alt} onClick={() => open(mode)}>{t.anyway(size(own.mb))}</button>
        </div>
      ) : (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={() => open(mode)}>{t.ownBtn(name)}</button>
          <p className={s.small}>{t.ownVersion(own.version, size(own.mb))}</p>
        </div>
      )) : !zip ? <p className={s.onphone}>{t.fail.no_file}</p> : phone ? (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={pass}>{t.sendLink}</button>
          <p className={s.small} role="status">{note || t.onPhone}</p>
          <button type="button" className={s.alt} onClick={() => open('zip')}>{t.anyway(size(zip.mb))}</button>
        </div>
      ) : (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={() => open('zip')}>{t.zip}</button>
          {rbz && <button type="button" className={s.alt} onClick={() => open('rbz')}>{t.rbz}</button>}
          <p className={s.small}>{t.version(zip.version, size(zip.mb), rbz && size(rbz.mb))}</p>
        </div>
      )}

      <dialog ref={box} className={s.dialog} aria-labelledby="f-title" onClick={(e) => e.target === box.current && box.current.close()}>
        <div className={s.sheet}>
          <button type="button" className={s.close} aria-label={t.close} onClick={() => box.current.close()}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <h2 id="f-title" tabIndex={-1}>{done ? t.downloading : kind === mode && mode ? t.ownBtn(name) : kind === 'zip' ? t.zip : t.rbzTitle}</h2>
          {done && (
            <div className={s.done}>
              <p>{kind === mode && mode ? t.doneOwn : kind === 'zip' ? t.doneZip : t.doneRbz}</p>
              <button type="button" className={s.cta} onClick={() => { box.current.close(); document.getElementById(isDoor ? anchor : 'cai-dat').scrollIntoView(); }}>{t.howTo}</button>
              <Next id={kind} lang={lang} />
            </div>
          )}
          <form ref={form} hidden={done} method="post" action="/api/key/tai" encType="multipart/form-data" noValidate onSubmit={send}>
            <p>{free ? t.whyFree : t.why}</p>
            {field('name', t.name, { maxLength: 50, autoComplete: 'name' })}
            {field('phone', t.phone, { type: 'tel', maxLength: 20, autoComplete: 'tel' })}
            {field('email', t.email, { type: 'email', maxLength: 100, autoComplete: 'email' })}
            <input type="hidden" name="kind" value={kind} readOnly />
            <input type="hidden" name="nguon" value={from} readOnly />
            <p className={s.error} role="alert">{err.all}</p>
            <button className={s.cta} disabled={busy}>{busy ? t.checking : t.submit}</button>
            <p className={s.small}>{t.privacy}</p>
          </form>
        </div>
      </dialog>
    </>
  );
}
