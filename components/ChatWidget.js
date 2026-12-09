'use client';

import { useEffect, useRef, useState } from 'react';

const STORE = 'chat-1001';
// Giữ hội thoại hợp lệ (khách / trợ lý xen kẽ): bỏ thông báo lỗi và câu hỏi chưa được trả lời.
function tidy(list) {
  const out = [];
  for (const m of list) {
    if (m.note || !m.content) continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1] = m;
    else out.push(m);
  }
  while (out.length && out[out.length - 1].role === 'user') out.pop();
  while (out.length && out[0].role !== 'user') out.shift();
  return out.map(({ role, content }) => ({ role, content }));
}

const URL_RE = /(https?:\/\/[^\s)]+[^\s).,;:!?])/g;

// Hiện đường dẫn trong câu trả lời thành liên kết bấm được.
function Linkify({ text, contactHref }) {
  const parts = text.split(URL_RE);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    let href = part;
    let external = true;
    try {
      const u = new URL(part);
      if (u.hostname.endsWith('1001concept.com')) {
        href = u.pathname + u.search + u.hash;
        external = false;
      }
    } catch {
      return part;
    }
    return (
      <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {external ? part.replace(/^https?:\/\//, '') : href === '/vi/contact' || href === '/en/contact' ? contactHref : href}
      </a>
    );
  });
}

export default function ChatWidget({ t, lang }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  // nhớ cuộc trò chuyện trong phiên duyệt web
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || '[]');
      if (Array.isArray(saved)) setMessages(tidy(saved));
    } catch {}
  }, []);
  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(tidy(messages)));
    } catch {}
  }, [messages, busy]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...tidy(messages), { role: 'user', content: q }];
    setMessages([...messages, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const setLast = (content, note = false) =>
      setMessages((list) => [...list.slice(0, -1), { role: 'assistant', content, ...(note ? { note: true } : {}) }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, lang }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        setLast(res.status === 429 ? t.limit : t.error, true);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        const cut = answer.indexOf('\u0000');
        setLast(cut === -1 ? answer : answer.slice(0, cut));
      }
      const cut = answer.indexOf('\u0000');
      if (cut !== -1) {
        const flag = answer.slice(cut + 1);
        const shown = answer.slice(0, cut).trim();
        if (!shown) setLast(flag === 'refusal' ? t.refusal : t.error, true);
        else setLast(shown);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') setLast(t.error, true);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
  }

  const contactHref = `/${lang}/contact`;

  return (
    <>
      <button
        type="button"
        className="dock__chat"
        aria-label={t.open}
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5h-2.5z" strokeLinejoin="round" />
          <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="dock__label" aria-hidden="true">
          {t.label}
        </span>
      </button>

      <section id="chat-panel" className="chat" data-open={open || undefined} aria-label={t.title} hidden={!open}>
        <header className="chat__head">
          <div>
            <p className="chat__title">{t.title}</p>
            <p className="chat__sub">{t.subtitle}</p>
          </div>
          {messages.length > 0 && (
            <button type="button" className="chat__icon" onClick={reset} aria-label={t.reset} title={t.reset}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.5H8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <button type="button" className="chat__icon" onClick={() => setOpen(false)} aria-label={t.close} title={t.close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="chat__log" ref={logRef} aria-live="polite" data-lenis-prevent>
          <p className="chat__msg chat__msg--bot">{t.greeting}</p>
          {messages.length === 0 && (
            <div className="chat__chips">
              {t.suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) =>
            m.role === 'user' ? (
              <p key={i} className="chat__msg chat__msg--user">
                {m.content}
              </p>
            ) : (
              <p key={i} className={`chat__msg chat__msg--bot${m.note ? ' chat__msg--note' : ''}`}>
                {m.content ? (
                  <Linkify text={m.content} contactHref={t.contact} />
                ) : (
                  <span className="chat__dots" aria-label="…">
                    <i />
                    <i />
                    <i />
                  </span>
                )}
                {m.note && (
                  <>
                    {' '}
                    <a href={contactHref}>{t.contact}</a>
                  </>
                )}
              </p>
            ),
          )}
        </div>

        <form
          className="chat__form"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={800}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label={t.send}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
        <p className="chat__fine">{t.note}</p>
      </section>
    </>
  );
}
