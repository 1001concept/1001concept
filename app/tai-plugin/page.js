import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { Compare, Download, Tool } from './TaiPlugin';
import { PLUGINS } from './plugins';
import { TEXT, pickLang } from './text';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

// Cột nút liên hệ nổi bên phải: TikTok, Facebook, WhatsApp, Zalo
const social = (label) => site.social.find((x) => x.label === label)?.href;
const NAMES = { tiktok: 'TikTok', facebook: 'Facebook', whatsapp: 'WhatsApp', zalo: 'Zalo' };
function Dock({ t, zalo, out }) {
  const items = [
    ['tiktok', social('TikTok'), <path key="i" fill="currentColor" d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.1c-1.5 0-2.9-.5-4-1.3v6.2c0 3.4-2.7 5.8-5.8 5.8S5 18.2 5 15c0-3.3 2.9-5.9 6.3-5.5v3.2c-1.5-.4-3.1.6-3.1 2.3 0 1.4 1.1 2.5 2.5 2.5s2.6-1 2.6-2.6V3h3.3Z" />],
    ['facebook', social('Facebook'), <path key="i" fill="currentColor" d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v1.9H8v3.2h2.6v9.8H14v-9.8h2.7l.4-3.2H14Z" />],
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

export async function generateMetadata({ searchParams }) {
  const lang = pickLang((await searchParams)?.lang);
  return { title: TEXT[lang].title };
}

export default async function Page({ searchParams }) {
  if (!downloadReady()) notFound();
  const lang = pickLang((await searchParams)?.lang);
  const t = TEXT[lang];
  const files = await newest();
  const zalo = `https://zalo.me/${site.zalo}`;
  const phone = site.phone.replace('+84 ', '0');
  const info = (f) => (f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null);
  const out = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <main className={s.page}>
      <section className={s.store}>
        <div className={s.top}>
          <a href={`/${lang}`} className={s.logo}>
            <Logo id="logo-tai" />
          </a>
          <div className={s.langs} role="group" aria-label={t.langLabel} lang="en">
            <a href="?lang=vi" aria-current={lang === 'vi' ? 'true' : undefined} hrefLang="vi">VI</a>
            <a href="?lang=en" aria-current={lang === 'en' ? 'true' : undefined} hrefLang="en">EN</a>
          </div>
        </div>
        <div className={s.storeHead}>
          <h1>{t.store.h1}</h1>
          <p>{t.store.lead}</p>
        </div>
        <ul className={s.grid}>
          {PLUGINS.map((p) => ({ ...p, ...p[lang] })).map((x) => (
            <li key={x.code}>
              <article className={s.card}>
                <div className={s.shot}>
                  <img src={x.img} alt={x.alt} width="960" height="600" />
                  <span>{x.code}</span>
                </div>
                <div className={s.body}>
                  <h2>{x.name}</h2>
                  <p>{x.text}</p>
                  <p className={s.plan}>
                    <span>{x.plan[0]}</span>
                    <b>{x.plan[1]}</b>
                  </p>
                  <div className={s.pair2}>
                    <a className={s.cta} href={zalo} {...out}>{x.buy}</a>
                    {x.group && site.zaloGroup && <a className={s.ghost} href={site.zaloGroup} {...out}>{t.store.group}</a>}
                  </div>
                  {x.trial && <a className={s.trial} href={zalo} {...out}>{x.trial}</a>}
                  <div className={s.links}>
                    <a href={x.detail}>{t.store.detail}</a>
                    {x.download && <a href={x.download}>{t.store.download}</a>}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.hero} id="tai">
        <div className={s.intro}>
          <div>
            <h2>{t.hero.h2}</h2>
            <p className={s.lead}>{t.hero.lead}</p>
            <Download zip={info(files.zip)} rbz={info(files.rbz)} lang={lang} />
          </div>
          <p className={s.small}>
            {t.hero.small[0]}<a href="#lien-he">{t.hero.small[1]}</a>{t.hero.small[2]}
          </p>
        </div>
        <Compare lang={lang} />
      </section>

      <Tool lang={lang} />

      <section className={s.setup} id="cai-dat">
        <div>
          <h2>{t.setup.h2}</h2>
          <p>{t.setup.lead}</p>
          <h3>{t.setup.needH}</h3>
          <ul>
            {t.setup.need.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
        <ol>
          {t.setup.steps.map(([h, d]) => (
            <li key={h}>
              <b>{h}</b>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.update}>
        <h2>{t.update.h2}</h2>
        <p>{t.update.p}</p>
      </section>

      <section className={s.contact} id="lien-he">
        <div>
          <h2>{t.contact.h2}</h2>
          <p>{t.contact.p}</p>
        </div>
        <dl className={s.reach}>
          <div>
            <dt>{t.contact.zalo}</dt>
            <dd><a href={zalo} {...out}>{phone}</a></dd>
          </div>
          {site.zaloGroup && (
            <div>
              <dt>{t.contact.group}</dt>
              <dd><a href={site.zaloGroup} {...out}>{t.contact.groupLink}</a></dd>
            </div>
          )}
          <div>
            <dt>{t.contact.phone}</dt>
            <dd><a href={`tel:${site.phoneHref}`}>{phone}</a></dd>
          </div>
        </dl>
      </section>
      <Dock t={t} zalo={zalo} out={out} />
    </main>
  );
}
