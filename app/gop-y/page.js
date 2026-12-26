import Logo from '@/components/Logo';
import { site } from '@/content/site';
import Form from './Form';
import s from './gop-y.module.css';

export const dynamic = 'force-dynamic';

const T = {
  vi: { h1: 'Góp ý và báo lỗi', p: 'Gặp lỗi hoặc muốn 1001 AI Render có thêm gì, bạn viết ở đây. Chỉ 1001Concept đọc được.', langs: 'Ngôn ngữ' },
  en: { h1: 'Feedback and bugs', p: 'Found a problem or want something added to 1001 AI Render? Write it here. Only 1001Concept can read it.', langs: 'Language' },
};
const ver = (v) => String(v ?? '').replace(/[^\d.]/g, '').slice(0, 12);

export default async function Page({ searchParams }) {
  const q = (await searchParams) ?? {};
  const lang = q.lang === 'en' ? 'en' : 'vi';
  const t = T[lang];
  const v = ver(q.v), su = ver(q.su);
  const to = (l) => `?${new URLSearchParams({ lang: l, ...(v && { v }), ...(su && { su }) })}`;
  return (
    <main className={s.page} lang={lang}>
      <div className={s.top}>
        <a href={`/${lang}`} className={s.logo}><Logo id="logo-gop-y" /></a>
        <div className={s.langs} role="group" aria-label={t.langs}>
          <a href={to('vi')} aria-current={lang === 'vi' ? 'true' : undefined} hrefLang="vi">VI</a>
          <a href={to('en')} aria-current={lang === 'en' ? 'true' : undefined} hrefLang="en">EN</a>
        </div>
      </div>
      <div className={s.body}>
        <header>
          <h1>{t.h1}</h1>
          <p>{t.p}</p>
        </header>
        <Form lang={lang} version={v} su={su} zalo={`https://zalo.me/${site.zalo}`} />
      </div>
    </main>
  );
}
