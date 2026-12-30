'use client';

// Mua plugin: điền thông tin, quét mã QR chuyển khoản, chờ xác nhận rồi tải.
// Đơn được nhớ trên máy này; link đơn hàng (#don-...) mở lại được trên máy khác.
import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import s from './tai.module.css';
import m from './mua.module.css';
import { TEXT } from './text';
import { Next, source } from './Next';

const T = {
  vi: {
    buy: (n) => `Mua ${n}`, open: (p) => `Mua ${p}`, version: (v) => `Bản ${v}. Trả một lần, dùng lâu dài trên một máy.`,
    zalo: 'Nhắn Zalo để mua', soon: 'Thanh toán qua mã QR sắp mở. Tạm thời nhắn Zalo để mua.',
    why: 'Thông tin này để 1001Concept xác nhận đơn và hỗ trợ bạn khi cần. Mỗi đơn tải một lần và dùng trên một máy.', next: 'Tiếp tục thanh toán',
    pay: 'Chuyển khoản để nhận plugin', scan: 'Mở app ngân hàng, quét mã. Số tiền và nội dung đã điền sẵn.', qr: 'Mã QR chuyển khoản',
    bank: 'Ngân hàng', account: 'Số tài khoản', holder: 'Chủ tài khoản', amount: 'Số tiền', note: 'Nội dung', keep: 'Giữ nguyên nội dung để đơn được nhận ra.',
    both: (p, u) => `Chuyển khoản ${p}. Trả qua PayPal ${u} USD, đã gồm phí.`, ways: 'Cách thanh toán', byBank: 'Chuyển khoản', payPp: 'Thanh toán để nhận plugin', ppScan: 'Bấm nút để mở PayPal, số tiền đã điền sẵn. Dán mã đơn vào ô ghi chú để đơn được nhận ra. Trả xong, quay lại đây báo cho 1001Concept.', ppCode: 'Mã đơn', ppCopy: 'Chép mã đơn', ppCopied: 'Đã chép mã đơn.', ppGo: (u) => `Mở PayPal, trả ${u} USD`, ppSaid: 'Tôi đã trả qua PayPal',
    said: 'Tôi đã chuyển khoản', wait: 'Đang chờ 1001Concept xác nhận', waitNote: 'Xác nhận xong là nút tải hiện tại đây. Bạn đóng trang cũng được, lúc khác mở lại đơn vẫn còn.',
        link: 'Chép link đơn hàng', linkNote: 'Mở link này trên máy có SketchUp để tải.', copied: 'Đã chép link đơn hàng.', copyFail: 'Không chép được.',
    ask: 'Cần hỗ trợ, nhắn Zalo', paid: 'Đã nhận thanh toán', paidNote: 'Cảm ơn bạn. Mỗi đơn chỉ tải một lần, nên hãy tải trên đúng máy có SketchUp.', codeNote: 'Mở plugin lần đầu, nhập mã này để kích hoạt. Mã dùng cho một máy.', codeName: 'Mã đơn hàng',
    got: 'Đơn này đã tải', gotNote: 'Mỗi đơn chỉ tải một lần. Tải bị lỗi hoặc cần đổi máy thì nhắn Zalo, 1001Concept mở lại cho bạn.', grace: 'Đã bắt đầu tải. Nếu tải lỗi, bạn bấm lại được trong 15 phút.', get: 'Tải plugin', fresh: 'Đặt đơn mới',
    pro: {
      pay: 'Thanh toán bản Pro', payPp: 'Thanh toán bản Pro', pick: 'Chọn gói', open: 'Mua Pro trên web', see: 'Xem đơn của tôi', code: 'Xem mã kích hoạt', only: 'Gói này chỉ trả qua PayPal.', term: 'Gói',
      errs: { price: 'Giá vừa thay đổi. Tải lại trang để xem giá mới.', first: 'Số điện thoại này đã mua Pro. Giá sự kiện chỉ dành cho lần mua đầu tiên. Bạn chọn gói khác, hoặc gia hạn ngay trong plugin.' },
      why: '1001Studio dùng thông tin này để xác nhận đơn và hỗ trợ bạn khi cần. Có mã ưu đãi hoặc voucher thì mua trong plugin để được giảm.',
      wait: 'Đang chờ 1001Studio xác nhận', waitNote: 'Xác nhận xong là mã kích hoạt hiện tại đây. Bạn đóng trang cũng được, lúc khác mở lại đơn vẫn còn. Trong lúc chờ, bạn bấm dùng thử Pro 3 ngày trong plugin được.',
      ppScan: 'Bấm nút để mở PayPal, số tiền đã điền sẵn. Dán mã đơn vào ô ghi chú để đơn được nhận ra. Trả xong, quay lại đây báo cho 1001Studio.',
      codeName: 'Mã kích hoạt', copy: 'Chép mã kích hoạt', copied: 'Đã chép mã kích hoạt.', used: 'Mã này đã được nhập vào plugin.',
      steps: ['Mở 1001 AI Render trong SketchUp, bấm Nâng cấp ở góc trên.', 'Bấm "Tôi đã có key", nhập mã này rồi bấm Kích hoạt.', 'Số ngày Pro tính từ lúc nhập mã. Gói 2 máy thì nhập cùng mã này trên máy thứ hai.'],
      linkNote: 'Mở link này trên máy có SketchUp để lấy mã.', none: 'Chưa cài plugin? Tải bản Classic',
    },
    noOrder: 'Đơn này không còn trên hệ thống. Bạn đặt lại giúp nhé.', noBank: 'Chưa mở thanh toán trực tuyến. Nhắn Zalo để mua.',
  },
  en: {
    buy: (n) => `Buy ${n}`, open: (p) => `Buy for ${p}`, version: (v) => `Version ${v}. Pay once, keep using it on one computer.`,
    zalo: 'Message on Zalo to buy', soon: 'QR payment opens soon. For now, message us on Zalo to buy.',
    why: '1001Concept uses these details to confirm your order and help you when needed. Each order is one download for one computer.', next: 'Continue to payment',
    pay: 'Pay by bank transfer', scan: 'Scan with a Vietnamese banking app. Amount and note are filled in.', qr: 'Bank transfer QR code',
    bank: 'Bank', account: 'Account number', holder: 'Account holder', amount: 'Amount', note: 'Transfer note', keep: 'Keep the note unchanged so we can match your order.',
    both: (p, u) => `PayPal: ${u} USD, fees included. Vietnamese bank transfer: ${p}.`, ways: 'Payment method', byBank: 'Bank transfer', payPp: 'Pay to get the plugin', ppScan: 'Open PayPal with the amount filled in. Paste the order code into the note so we can match your payment. Then come back here and tell us you have paid.', ppCode: 'Order code', ppCopy: 'Copy order code', ppCopied: 'Order code copied.', ppGo: (u) => `Open PayPal and pay ${u} USD`, ppSaid: 'I have paid with PayPal',
    said: 'I have paid', wait: 'Waiting for 1001Concept to confirm', waitNote: 'The download button appears here once your payment is confirmed. You can close this page; your order will still be here.',
        link: 'Copy order link', linkNote: 'Open this link on the computer with SketchUp to download.', copied: 'Order link copied.', copyFail: 'Could not copy.',
    ask: 'Need help? Message on Zalo', paid: 'Payment received', paidNote: 'Thank you. Each order downloads once, so use the computer that has SketchUp.', codeNote: 'Enter this code the first time you open the plugin. It works on one computer.', codeName: 'Order code',
    got: 'Already downloaded', gotNote: 'Each order downloads once. If the download failed or you need another computer, message us on Zalo and we will reopen it.', grace: 'Download started. If it fails, you can press again within 15 minutes.', get: 'Download plugin', fresh: 'Place a new order',
    pro: {
      pay: 'Pay for Pro', payPp: 'Pay for Pro', pick: 'Choose a plan', open: 'Buy Pro online', see: 'View my order', code: 'View activation code', only: 'This plan is PayPal only.', term: 'Plan',
      errs: { price: 'The price has just changed. Reload the page to see it.', first: 'This phone number has already bought Pro. The event price is for a first purchase only. Pick another plan, or renew inside the plugin.' },
      why: '1001Studio uses these details to confirm your order and help you when needed. If you have a discount code or voucher, buy inside the plugin to use it.',
      wait: 'Waiting for 1001Studio to confirm', waitNote: 'Your activation code appears here once the payment is confirmed. You can close this page; your order will still be here. While you wait, you can start the 3-day Pro trial in the plugin.',
      ppScan: 'Open PayPal with the amount filled in. Paste the order code into the note so we can match your payment. Then come back here and tell us you have paid.',
      codeName: 'Activation code', copy: 'Copy activation code', copied: 'Activation code copied.', used: 'This code has been entered in the plugin.',
      steps: ['Open 1001 AI Render in SketchUp and press Upgrade at the top.', 'Press "I have a key", enter this code and activate.', 'Your Pro days start when you enter the code. With a 2-computer plan, enter the same code on the second computer.'],
      linkNote: 'Open this link on the computer with SketchUp to get the code.', none: 'No plugin yet? Download Classic',
    },
    noOrder: 'This order is no longer in the system. Please order again.', noBank: 'Online payment is not open yet. Message us on Zalo to buy.',
  },
};
const KEEP = 'tai1001';
const load = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const save = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };

// plans: các gói của bản Pro, [{ id, name, sub, price, was, usd, amount }]. Có plans thì mua xong nhận mã kích hoạt thay cho nút tải.
export function Buy({ id, name, anchor, lang, open: ready, price, usd, zalo, version, plans }) {
  const t = plans ? { ...T[lang], ...T[lang].pro } : T[lang];
  const dl = TEXT[lang].dl;
  const slot = `don1001-${id}`;
  const box = useRef(null);
  const form = useRef(null);
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [term, setTerm] = useState(plans?.[0].id);
  const [way, setWay] = useState(lang === 'en' ? 'paypal' : 'bank'); // khách xem bản tiếng Anh thường không có app ngân hàng Việt

  const call = async (body) => {
    try {
      const r = await fetch('/api/key/mua', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return await r.json();
    } catch { return null; }
  };
  const forget = () => { save(slot, ''); setOrder(null); setNote(''); };
  const refresh = async (token) => {
    const j = await call({ action: 'status', token });
    if (j?.code) { save(slot, token); setOrder(j); } else if (j?.error === 'no_order') { forget(); setErr({ all: t.noOrder }); }
  };
  const show = () => {
    setErr({}); setNote('');
    try { for (const [n, v] of Object.entries(JSON.parse(load(KEEP) || '{}'))) { const f = form.current?.elements[n]; if (f && !f.value) f.value = v; } } catch {}
    if (!box.current.open) box.current.showModal();
    box.current.querySelector('h2').focus();
  };

  useEffect(() => { document.documentElement.lang = lang; source(); }, [lang]);
  useEffect(() => {
    const go = () => {
      const link = /^#don-([\w-]+\.[\w-]+)$/.exec(location.hash);
      if (!link && location.hash !== `#tai-${anchor}`) return;
      history.replaceState(null, '', location.pathname + location.search);
      if (link) refresh(link[1]);
      if (ready || link) show();
    };
    if (load(slot)) refresh(load(slot));
    go();
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  // chờ xác nhận: hỏi lại mỗi 5 giây khi trang đang mở, và ngay khi khách quay lại từ app ngân hàng
  const token = order?.token;
  const pending = order && order.status !== 'paid';
  useEffect(() => {
    if (!pending) return;
    const ask = () => { if (!document.hidden) refresh(token); };
    const timer = setInterval(ask, 5000);
    document.addEventListener('visibilitychange', ask);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', ask); };
  }, [token, pending]);

  const send = async (e) => {
    e.preventDefault();
    const f = form.current;
    const who = Object.fromEntries(['name', 'phone', 'email'].map((n) => [n, f.elements[n].value.trim()]));
    setErr({}); setBusy(true);
    const j = await call({ action: 'order', plugin: id, term, gia: plans?.find((p) => p.id === term).amount, lang, nguon: source(), ...who });
    setBusy(false);
    if (!j) return setErr({ all: dl.offline });
    if (dl.need[j.error]) { setErr({ [j.error]: dl.need[j.error] }); return setTimeout(() => f.elements[j.error].focus()); }
    if (!j.code) return setErr({ all: j.error === 'no_bank' ? t.noBank : t.errs?.[j.error] || dl.fail[j.error] || dl.server });
    save(KEEP, JSON.stringify(who)); save(slot, j.token); setOrder(j);
    box.current.scrollTop = 0;
  };
  // hỏi trước để báo lỗi ngay trong hộp, được thì mới gửi form tải
  const get = async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    setBusy(true);
    const body = new FormData(f);
    body.set('check', '1');
    const r = await fetch('/api/key/tai', { method: 'POST', body }).catch(() => null);
    setBusy(false);
    if (!r) return setNote(dl.offline);
    if (r.ok) { f.submit(); setTimeout(() => refresh(token), 2500); } else if (r.status === 429) setNote(dl.fail.limit || dl.server); else refresh(token);
  };
  // đã báo rồi thì chỉ hiện đúng cách khách đã chọn
  const pp = order?.paypal && (!order.qr || (order.status === 'said' ? order.via === 'paypal' : way === 'paypal'));
  const said = async () => {
    setBusy(true);
    const j = await call({ action: 'said', token, via: pp ? 'paypal' : undefined });
    setBusy(false);
    if (j?.code) setOrder(j); else setNote(dl.offline);
  };
  const copy = () => put(`${location.origin}${location.pathname}?lang=${lang}#don-${token}`, T[lang].copied);
  const put = (text, done) => {
    const x = document.createElement('textarea');
    x.value = text; x.readOnly = true;
    box.current.append(x); x.select();
    const ok = document.execCommand('copy');
    x.remove(); setNote(ok ? done : t.copyFail);
  };

  const field = (n, label, props) => (
    <div className={s.field}>
      <label htmlFor={`m-${n}`}>{label}</label>
      <input id={`m-${n}`} name={n} aria-invalid={Boolean(err[n])} aria-describedby={`me-${n}`} {...props} />
      <small id={`me-${n}`} role="alert">{err[n]}</small>
    </div>
  );
  const help = (
    <p className={m.helps}>
      <a className={m.help} href={zalo} target="_blank" rel="noopener noreferrer">{t.ask}</a>
      {site.whatsapp && <a className={m.help} href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
    </p>
  );

  return (
    <>
      <div className={s.get}>
        {ready || order
          ? <button type="button" className={s.cta} onClick={show}>{plans ? (!order ? t.open : pending ? t.see : t.code) : order?.status === 'paid' ? t.get : t.open(price)}</button>
          : <a className={m.zalo} href={zalo} target="_blank" rel="noopener noreferrer">{t.zalo}</a>}
        {ready && usd && !plans && !order && <p className={s.small}>{t.both(price, usd)}</p>}
        {(!plans || !(ready || order)) && <p className={s.small}>{ready || order ? version && t.version(version) : t.soon}</p>}
      </div>

      <dialog ref={box} className={s.dialog} aria-labelledby="m-title" onClick={(e) => e.target === box.current && box.current.close()}>
        <div className={s.sheet}>
          <button type="button" className={s.close} aria-label={dl.close} onClick={() => box.current.close()}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <h2 id="m-title" tabIndex={-1}>{!order ? t.buy(name) : pending ? (order.paypal ? t.payPp : t.pay) : t.paid}</h2>

          {!order && (
            <form ref={form} noValidate onSubmit={send}>
              {plans && (
                <fieldset className={m.plans}>
                  <legend>{t.pick}</legend>
                  {plans.map((p) => (
                    <label key={p.id}>
                      <input type="radio" name="term" value={p.id} checked={term === p.id} onChange={() => setTerm(p.id)} />
                      <span>{p.name}<small>{p.sub}</small></span>
                      <b>{p.was && <s>{p.was}</s>}{p.price || p.usd}{p.price && p.usd && <small>{p.usd}</small>}</b>
                    </label>
                  ))}
                </fieldset>
              )}
              <p>{t.why}</p>
              {field('name', dl.name, { maxLength: 50, autoComplete: 'name' })}
              {field('phone', dl.phone, { type: 'tel', maxLength: 20, autoComplete: 'tel' })}
              {field('email', dl.email, { type: 'email', maxLength: 100, autoComplete: 'email' })}
              <p className={s.error} role="alert">{err.all}</p>
              <button className={s.cta} disabled={busy}>{busy ? dl.checking : t.next}</button>
              {help}
            </form>
          )}

          {pending && (
            <div className={m.pay}>
              {plans && <p><b>{plans.find((p) => p.id === order.term)?.name}</b>{!order.qr && order.paypal && `. ${t.only}`}</p>}
              {order.paypal && order.qr && order.status !== 'said' && (
                <div className={m.ways} role="group" aria-label={t.ways}>
                  <button type="button" aria-pressed={!pp} onClick={() => { setWay('bank'); setNote(''); }}>{t.byBank}</button>
                  <button type="button" aria-pressed={Boolean(pp)} onClick={() => { setWay('paypal'); setNote(''); }}>PayPal</button>
                </div>
              )}
              {pp ? (
                <>
                  <p>{t.ppScan}</p>
                  <dl className={m.facts}>
                    <div><dt>{t.amount}</dt><dd>{order.paypal.usd} USD</dd></div>
                    <div><dt>{t.ppCode}</dt><dd><b>{order.code}</b></dd></div>
                  </dl>
                  <button type="button" className={s.alt} onClick={() => put(order.code, t.ppCopied)}>{t.ppCopy}</button>
                  {order.status !== 'said' && <a className={m.paypal} href={order.paypal.url} target="_blank" rel="noopener noreferrer">{t.ppGo(order.paypal.usd)}</a>}
                </>
              ) : order.qr ? (
                <>
                  <p>{t.scan}</p>
                  <svg className={m.qr} viewBox={`0 0 ${order.qr.size} ${order.qr.size}`} role="img" aria-label={t.qr} shapeRendering="crispEdges">
                    <rect width="100%" height="100%" fill="#fff" /><path d={order.qr.d} fill="#000" />
                  </svg>
                  <dl className={m.facts}>
                    <div><dt>{t.bank}</dt><dd>{order.bank.name}</dd></div>
                    <div><dt>{t.account}</dt><dd>{order.bank.account}</dd></div>
                    <div><dt>{t.holder}</dt><dd>{order.bank.holder}</dd></div>
                    <div><dt>{t.amount}</dt><dd>{String(order.amount).replace(/\B(?=(\d{3})+$)/g, '.')}đ</dd></div>
                    <div><dt>{t.note}</dt><dd><b>{order.code}</b></dd></div>
                  </dl>
                  <p className={s.small}>{t.keep}</p>
                </>
              ) : <p>{t.noBank}</p>}
              {order.status === 'said'
                ? <div className={m.wait} role="status"><b>{t.wait}</b><p>{t.waitNote}</p></div>
                : (order.qr || pp) && <button type="button" className={s.cta} disabled={busy} onClick={said}>{pp ? t.ppSaid : t.said}</button>}
              <button type="button" className={s.alt} onClick={copy}>{t.link}</button>
              <p className={s.small} role="status">{note || t.linkNote}</p>
              {help}
            </div>
          )}

          {order?.status === 'paid' && plans && (
            <div className={m.pay}>
              <dl className={m.facts}>
                <div><dt>{t.term}</dt><dd>{plans.find((p) => p.id === order.term)?.name}</dd></div>
                <div><dt>{t.codeName}</dt><dd><b>{order.code}</b></dd></div>
              </dl>
              <button type="button" className={s.cta} onClick={() => put(order.code, t.copied)}>{t.copy}</button>
              <p className={s.small} role="status">{note || (order.active && t.used)}</p>
              <ol className={m.steps}>{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <a className={m.help} href="#tai-bo-cai" onClick={() => box.current.close()}>{t.none}</a>
              <button type="button" className={s.alt} onClick={forget}>{t.fresh}</button>
              {help}
            </div>
          )}

          {order?.status === 'paid' && !plans && (
            <div className={m.pay}>
              {order.canGet && <p>{t.paidNote}</p>}
              <dl className={m.facts}><div><dt>{t.codeName}</dt><dd><b>{order.code}</b></dd></div></dl>
              <p className={s.small}>{t.codeNote}</p>
              {order.down && !order.canGet && <div className={m.wait} role="status"><b>{t.got}</b><p>{t.gotNote}</p></div>}
              {order.canGet && <form method="post" action="/api/key/tai" encType="multipart/form-data" onSubmit={get}>
                <input type="hidden" name="kind" value={id} readOnly />
                <input type="hidden" name="don" value={token} readOnly />
                <button className={s.cta} disabled={busy}>{t.get}</button>
              </form>}
              {order.canGet && order.down && <p className={s.small} role="status">{t.grace}</p>}
              {order.canGet && <button type="button" className={s.alt} onClick={copy}>{t.link}</button>}
              <p className={s.small} role="status">{note || (order.canGet && t.linkNote)}</p>
              <button type="button" className={s.alt} onClick={forget}>{t.fresh}</button>
              {help}
              {order.down && <Next id={id} lang={lang} />}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
