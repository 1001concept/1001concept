import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import { PAID, money } from '@/lib/don-hang';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { Compare, Download, Tool } from './TaiPlugin';
import { Dock } from './Dock';
import { PLUGINS } from './plugins';
import { TEXT, pickLang } from './text';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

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
                    <b>{x.sale ? <><s>{money(PAID[x.id].was)}</s> {money(PAID[x.id].price)}</> : x.was ? <><s>{money(x.was)}</s> {money(0)}</> : x.plan[1]}</b>
                  </p>
                  <div className={s.pair2}>
                    <a className={s.cta} {...(x.free || x.sale ? { href: x.download.replace('#', `?lang=${lang}#`) } : { href: zalo, ...out })}>{x.buy}</a>
                    {x.group && site.zaloGroup && <a className={s.ghost} href={site.zaloGroup} {...out}>{t.store.group}</a>}
                  </div>
                  {x.trial && <a className={s.trial} href={zalo} {...out}>{x.trial}</a>}
                  <div className={s.links}>
                    <a href={x.detail.startsWith('/') ? `${x.detail}?lang=${lang}` : x.detail} {...(x.detail.startsWith('/') ? out : {})}>{t.store.detail}</a>
                    {x.download && !x.free && !x.sale && <a href={x.download.startsWith('/') ? `${x.download.replace('#', `?lang=${lang}#`)}` : x.download} {...(x.download.startsWith('/') ? out : {})}>{t.store.download}</a>}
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
