'use client';

import { useEffect, useRef, useState } from 'react';
import s from './tai.module.css';

const IMG = '/images/plugin/';
// from: ảnh bên trái là khung chụp thẳng từ SketchUp hay ảnh đưa vào bằng nút Nhập ảnh
const SCENES = [
  { file: 'phong-khach-toi', name: 'Phòng khách tối màu', from: 'Khung SketchUp' },
  { file: 'phong-khach', name: 'Phòng khách gỗ', from: 'Khung SketchUp' },
  { file: 'ho-boi', name: 'Biệt thự có hồ bơi', from: 'Khung đưa vào' },
  { file: 'loi-vao', name: 'Lối vào', from: 'Khung đưa vào' },
  { file: 'phong-tam', name: 'Phòng tắm', from: 'Khung đưa vào' },
];

// Kéo để so khung đưa vào với ảnh render, bấm ảnh nhỏ để đổi không gian.
export function Compare() {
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

  const scene = SCENES[pick];
  return (
    <figure className={s.compare}>
      <div className={s.frame} style={{ '--at': `${at}%` }}>
        {SCENES.map((x, i) => seen.has(i) && (
          <div key={x.file} className={s.pair} data-on={i === pick} aria-hidden={i !== pick}>
            <img src={`${IMG}${x.file}-anh.webp`} alt={`Ảnh render: ${x.name.toLowerCase()}`} />
            <img className={s.before} src={`${IMG}${x.file}-khung.webp`} alt={`${x.from}: ${x.name.toLowerCase()}`} />
          </div>
        ))}
        <span className={s.line} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
        </span>
        <span className={s.tagL} data-off={at < 24}>{scene.from}</span>
        <span className={s.tagR} data-off={at > 80}>Ảnh render</span>
        <input type="range" min="0" max="100" step="0.5" value={at} aria-label="Kéo để so khung đưa vào với ảnh render"
          onPointerDown={() => { touched.current = true; }}
          onChange={(e) => { touched.current = true; setAt(+e.target.value); }} />
      </div>
      <figcaption>
        <span aria-live="polite">{scene.name}</span>
        <div>
          {SCENES.map((x, i) => (
            <button key={x.file} type="button" aria-label={x.name} aria-pressed={i === pick} onClick={() => choose(i)}>
              <img src={`${IMG}${x.file}-nho.webp`} alt="" width="144" height="144" />
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

const VIEWS = [
  { file: 'cua-so-render', name: 'Render', text: 'Chọn scene, tỉ lệ, phong cách, ánh sáng rồi bấm một nút. Thêm tối đa ba ảnh tham chiếu để lấy tinh thần và vật liệu.' },
  { file: 'cua-so-chinh', name: 'Chỉnh ảnh', text: 'Kéo sáng, tương phản, nhiệt màu cho cả ảnh hoặc riêng từng vật liệu. Giữ một nút để so với ảnh gốc.' },
];
const MORE = [
  ['Nhiều scene một lượt', 'Chọn các scene, plugin render lần lượt trong lúc bạn làm việc khác.'],
  ['Phóng to x4, x6', 'Ảnh đủ nét để in khổ lớn hoặc cắt chi tiết.'],
  ['Nhập ảnh có sẵn', 'Đưa một ảnh bên ngoài vào khung rồi render tiếp từ đó.'],
  ['Lưu cạnh file SketchUp', 'Mọi ảnh nằm trong thư mục AI_Render, mở lại chỉnh tiếp lúc nào cũng được.'],
];

export function Tool() {
  const [v, setV] = useState(0);
  return (
    <section className={s.tool}>
      <div className={s.toolHead}>
        <h2>Bên trong công cụ</h2>
        <div className={s.pick}>
          {VIEWS.map((x, i) => (
            <button key={x.file} type="button" aria-pressed={i === v} onClick={() => setV(i)}>
              <b>{x.name}</b>
              <span>{x.text}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={s.screen}>
        {VIEWS.map((x, i) => (
          <img key={x.file} src={`${IMG}${x.file}.webp`} alt={i === v ? `Cửa sổ plugin, thẻ ${x.name}` : ''} width="1920" height="1200" loading="lazy" data-on={i === v} />
        ))}
      </div>
      <dl className={s.more}>
        {MORE.map(([t, d]) => (
          <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}

const NEED = {
  name: 'Nhập họ và tên của bạn.',
  phone: 'Số điện thoại chưa đúng. Ví dụ: 0912 345 678.',
  email: 'Email chưa đúng. Ví dụ: ten@gmail.com.',
};
const FAIL = { limit: 'Thử quá nhiều lần. Chờ 10 phút rồi thử lại.', no_file: 'Chưa có bộ cài trên máy chủ. Báo lại cho 1001Concept.' };
const KEEP = 'tai1001';
const size = (mb) => `${mb < 1 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB`;

export function Download({ zip, rbz }) {
  const [kind, setKind] = useState('zip');
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [phone, setPhone] = useState(false);
  const [note, setNote] = useState('');
  const box = useRef(null);
  const form = useRef(null);

  useEffect(() => {
    setPhone(/Android|iPhone|iPad/i.test(navigator.userAgent));
    // nút Tải plugin trên thẻ ở đầu trang trỏ tới #tai-bo-cai: mở luôn hộp tải
    const go = () => {
      if (location.hash !== '#tai-bo-cai' || !box.current) return;
      history.replaceState(null, '', location.pathname);
      open('zip');
    };
    go();
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);

  // Trên điện thoại: gửi link sang máy tính. Không có bảng chia sẻ thì chép link.
  const pass = async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title: 'Tải 1001 AI Render', url }); } catch {}
      return;
    }
    const t = document.createElement('textarea');
    t.value = url; t.readOnly = true;
    document.body.append(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    setNote(ok ? 'Đã chép link. Dán vào Zalo hoặc email rồi mở trên máy tính.' : 'Không chép được. Giữ thanh địa chỉ để chép link.');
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
    if (!j) return setErr({ all: 'Không kết nối được. Kiểm tra mạng rồi thử lại.' });
    if (NEED[j.error]) {
      setErr({ [j.error]: NEED[j.error] });
      return setTimeout(() => f.elements[j.error].focus());
    }
    if (!r.ok) return setErr({ all: FAIL[j.error] || 'Máy chủ báo lỗi. Thử lại sau.' });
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
      {!zip ? <p className={s.onphone}>{FAIL.no_file}</p> : phone ? (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={pass}>Gửi link sang máy tính</button>
          <p className={s.small} role="status">{note || 'Plugin cài trên máy tính có SketchUp. Mở link này ở đó để tải.'}</p>
          <button type="button" className={s.alt} onClick={() => open('zip')}>Vẫn tải về máy này ({size(zip.mb)})</button>
        </div>
      ) : (
        <div className={s.get}>
          <button type="button" className={s.cta} onClick={() => open('zip')}>Tải bộ cài</button>
          {rbz && <button type="button" className={s.alt} onClick={() => open('rbz')}>Chỉ tải bản cập nhật</button>}
          <p className={s.small}>Bản {zip.version}, {size(zip.mb)}{rbz ? `. Bản cập nhật ${size(rbz.mb)}, dành cho máy đã cài.` : ''}</p>
        </div>
      )}

      <dialog ref={box} className={s.dialog} aria-labelledby="f-title" onClick={(e) => e.target === box.current && box.current.close()}>
        <div className={s.sheet}>
          <button type="button" className={s.close} aria-label="Đóng" onClick={() => box.current.close()}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <h2 id="f-title" tabIndex={-1}>{done ? 'Đang tải về' : kind === 'zip' ? 'Tải bộ cài' : 'Tải bản cập nhật'}</h2>
          {done && (
            <div className={s.done}>
              <p>File nằm trong thư mục Downloads. {kind === 'zip' ? 'Làm theo năm bước cài đặt ở cuối trang.' : 'Cài đè trong Extension Manager rồi mở lại SketchUp.'}</p>
              <button type="button" className={s.cta} onClick={() => { box.current.close(); document.getElementById('cai-dat').scrollIntoView(); }}>Xem cách cài</button>
            </div>
          )}
          <form ref={form} hidden={done} method="post" action="/api/key/tai" encType="multipart/form-data" noValidate onSubmit={send}>
            <p>Để lại thông tin để 1001Concept biết ai đang dùng và duyệt key cho bạn.</p>
            {field('name', 'Họ và tên', { maxLength: 50, autoComplete: 'name' })}
            {field('phone', 'Số điện thoại', { type: 'tel', maxLength: 20, autoComplete: 'tel' })}
            {field('email', 'Email', { type: 'email', maxLength: 100, autoComplete: 'email' })}
            <input type="hidden" name="kind" value={kind} readOnly />
            <p className={s.error} role="alert">{err.all}</p>
            <button className={s.cta} disabled={busy}>{busy ? 'Đang kiểm tra' : 'Tải về'}</button>
            <p className={s.small}>Chỉ dùng để quản lý người dùng plugin và liên hệ khi cần. Muốn xóa thì báo 1001Concept.</p>
          </form>
        </div>
      </dialog>
    </>
  );
}
