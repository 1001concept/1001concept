'use client';

// Gửi góp ý kèm tối đa ba ảnh. Ảnh được thu nhỏ thành JPEG ngay trên máy khách rồi mới gửi; dán ảnh chụp bằng Ctrl+V cũng được.
import { useEffect, useRef, useState } from 'react';
import s from './gop-y.module.css';

const MAX = 3;
const T = {
  vi: {
    kind: 'Bạn muốn gửi', kinds: [['loi', 'Báo lỗi'], ['them', 'Thêm tính năng'], ['khac', 'Góp ý khác']],
    text: 'Nội dung', hint: { loi: 'Đang làm gì thì gặp lỗi, plugin báo gì?', them: 'Bạn muốn plugin làm được gì?', khac: 'Bạn muốn nói gì với 1001Concept?' },
    img: 'Ảnh chụp màn hình', add: 'Thêm ảnh', paste: 'Tối đa 3 ảnh. Dán bằng Ctrl+V cũng được.', drop: (n) => `Bỏ ảnh ${n}`,
    v: 'Bản plugin', su: 'SketchUp', name: 'Tên', contact: 'Zalo hoặc email', opt: 'Không bắt buộc, để 1001Concept trả lời bạn khi cần.',
    warn: 'Đừng gửi key hay mật khẩu.', send: 'Gửi góp ý', busy: 'Đang gửi...',
    done: 'Đã nhận góp ý', doneP: 'Cảm ơn bạn. 1001Concept sẽ đọc và liên hệ nếu cần hỏi thêm.', again: 'Gửi góp ý khác', zalo: 'Cần gấp, nhắn Zalo',
    err: { text: 'Hãy viết nội dung góp ý, ít nhất vài chữ.', image: 'Ảnh này không đọc được. Chọn ảnh JPG hoặc PNG khác.', many: 'Chỉ gửi được 3 ảnh.', limit: 'Bạn đã gửi nhiều lần. Chờ một lúc rồi gửi tiếp.', net: 'Chưa gửi được. Kiểm tra mạng rồi bấm Gửi lại, nội dung vẫn còn.' },
  },
  en: {
    kind: 'You want to', kinds: [['loi', 'Report a bug'], ['them', 'Ask for a feature'], ['khac', 'Say something else']],
    text: 'Message', hint: { loi: 'What were you doing, and what did the plugin say?', them: 'What should the plugin be able to do?', khac: 'What would you like to tell 1001Concept?' },
    img: 'Screenshots', add: 'Add image', paste: 'Up to 3 images. You can also paste with Ctrl+V.', drop: (n) => `Remove image ${n}`,
    v: 'Plugin version', su: 'SketchUp', name: 'Name', contact: 'Zalo or email', opt: 'Optional, so 1001Concept can reply if needed.',
    warn: 'Do not send keys or passwords.', send: 'Send feedback', busy: 'Sending...',
    done: 'Feedback received', doneP: 'Thank you. 1001Concept will read it and contact you if there are questions.', again: 'Send another', zalo: 'Urgent? Message on Zalo',
    err: { text: 'Please write a few words.', image: 'This image could not be read. Try another JPG or PNG.', many: 'You can send 3 images at most.', limit: 'You have sent several already. Wait a while and try again.', net: 'Not sent. Check your connection and press Send again; your text is still here.' },
  },
};

async function shrink(file) {
  const bmp = await createImageBitmap(file);
  for (const [side, q] of [[2000, 0.85], [1600, 0.75], [1200, 0.65]]) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size < 1.9e6) return blob;
  }
  throw new Error('big');
}

export default function Form({ lang, version, su, zalo }) {
  const t = T[lang];
  const [kind, setKind] = useState('loi');
  const [imgs, setImgs] = useState([]);
  const [err, setErr] = useState(null); // { at: 'text' | 'img' | 'all', msg }
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const text = useRef(null);
  const head = useRef(null);
  const count = useRef(0);
  count.current = imgs.length;

  const add = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    if (!list.length) return files.length ? setErr({ at: 'img', msg: t.err.image }) : undefined;
    const room = MAX - count.current;
    setErr(list.length > room ? { at: 'img', msg: t.err.many } : null);
    for (const f of list.slice(0, room)) {
      try {
        const blob = await shrink(f);
        const item = { blob, url: URL.createObjectURL(blob) };
        setImgs((a) => (a.length < MAX ? [...a, item] : a));
      } catch { setErr({ at: 'img', msg: t.err.image }); }
    }
  };
  useEffect(() => {
    const paste = (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.some((x) => x.type.startsWith('image/'))) { e.preventDefault(); add(f); } };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  });
  useEffect(() => { if (done) head.current?.focus(); }, [done]);

  const send = async (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (String(d.get('text')).replace(/\s/g, '').length < 5) { setErr({ at: 'text', msg: t.err.text }); text.current.focus(); return; }
    d.delete('chon');
    imgs.forEach((x, i) => d.append('anh', x.blob, `${i}.jpg`));
    setBusy(true); setErr(null);
    let j = null;
    try { j = await (await fetch('/api/key/gop-y', { method: 'POST', body: d })).json(); } catch {}
    setBusy(false);
    if (j?.ok) { imgs.forEach((x) => URL.revokeObjectURL(x.url)); setImgs([]); setDone(true); return; }
    const c = j?.error;
    setErr(c === 'text' ? { at: 'text', msg: t.err.text } : c === 'image' || c === 'big' ? { at: 'img', msg: t.err.image } : { at: 'all', msg: c === 'limit' || c === 'full' ? t.err.limit : t.err.net });
  };

  if (done) return (
    <section className={s.done}>
      <h2 ref={head} tabIndex={-1}>{t.done}</h2>
      <p>{t.doneP}</p>
      <div className={s.acts}>
        <button type="button" className={s.send} onClick={() => setDone(false)}>{t.again}</button>
        <a href={zalo} target="_blank" rel="noopener noreferrer">{t.zalo}</a>
      </div>
    </section>
  );
  return (
    <form className={s.form} onSubmit={send} noValidate>
      <fieldset className={s.kinds}>
        <legend>{t.kind}</legend>
        {t.kinds.map(([id, label]) => (
          <label key={id}><input type="radio" name="kind" value={id} checked={kind === id} onChange={() => setKind(id)} /><span>{label}</span></label>
        ))}
      </fieldset>
      <div className={s.field}>
        <label htmlFor="noi-dung">{t.text}</label>
        <textarea ref={text} id="noi-dung" name="text" rows={6} maxLength={2000} placeholder={t.hint[kind]} aria-invalid={err?.at === 'text' || undefined} aria-describedby="noi-dung-loi luu-y" />
        <small id="noi-dung-loi" className={s.err} role="alert">{err?.at === 'text' ? err.msg : ''}</small>
        <small id="luu-y">{t.warn}</small>
      </div>
      <div className={s.field}>
        <span className={s.cap}>{t.img}</span>
        <div className={s.imgs}>
          {imgs.map((x, i) => (
            <figure key={x.url}>
              <img src={x.url} alt="" />
              <button type="button" aria-label={t.drop(i + 1)} onClick={() => { URL.revokeObjectURL(x.url); setImgs(imgs.filter((y) => y !== x)); }}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </figure>
          ))}
          {imgs.length < MAX && <label className={s.add}><input type="file" name="chon" accept="image/*" multiple onChange={(e) => { add([...e.target.files]); e.target.value = ''; }} /><span>{t.add}</span></label>}
        </div>
        <small>{t.paste}</small>
        <small className={s.err} role="alert">{err?.at === 'img' ? err.msg : ''}</small>
      </div>
      <div className={s.two}>
        <div className={s.field}><label htmlFor="ban">{t.v}</label><input id="ban" name="version" defaultValue={version} maxLength={12} autoComplete="off" placeholder="1.8.0" /></div>
        <div className={s.field}><label htmlFor="su">{t.su}</label><input id="su" name="su" defaultValue={su} maxLength={12} autoComplete="off" placeholder="2024" /></div>
        <div className={s.field}><label htmlFor="ten">{t.name}</label><input id="ten" name="name" maxLength={50} autoComplete="name" /></div>
        <div className={s.field}><label htmlFor="lh">{t.contact}</label><input id="lh" name="contact" maxLength={80} autoComplete="off" /></div>
      </div>
      <p className={s.opt}>{t.opt}</p>
      <input className={s.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className={s.send} disabled={busy}>{busy ? t.busy : t.send}</button>
      <p className={s.err} role="alert">{err?.at === 'all' ? err.msg : ''}</p>
    </form>
  );
}
