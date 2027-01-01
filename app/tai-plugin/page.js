import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import { PRO, money, priceNow, usdOf, usdPro, webPrice } from '@/lib/don-hang';
import { readAll } from '@/lib/key-server';
import { downloads } from '@/lib/luot-tai';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { Compare, Download, Slide, Tool } from './TaiPlugin';
import { Dock } from './Dock';
import { Gia } from './Gia';
import { Buy } from './Mua';
import { Phim } from './Phim';
import { Xem } from './Xem';
import { PLUGINS } from './plugins';
import { pluginMeta } from '@/lib/seo-plugin';
import { TEXT, pickLang } from './text';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

const Tick = ({ label }) => <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label={label} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

const Say = ({ x: [name, text], pro }) => (
  <div className={s.say}>
    <h3>{name}{pro ? <span>Pro</span> : null}</h3>
    <p>{text}</p>
  </div>
);

export async function generateMetadata({ searchParams }) {
  const lang = pickLang((await searchParams)?.lang);
  return pluginMeta(lang);
}

export default async function Page({ searchParams }) {
  if (!downloadReady()) notFound();
  const lang = pickLang((await searchParams)?.lang);
  const t = TEXT[lang];
  const files = await newest();
  const orders = await readAll('don');
  const luot = await downloads();
  const isNew = (x) => x.fresh && !luot[x.id]?.more;
  const { paypal, account } = await readAll('ngan-hang'); // chưa bật PayPal thì bảng giá chỉ có chuyển khoản, chưa nhập tài khoản thì mời nhắn Zalo
  // các gói Pro kèm giá đang bán; có sự kiện (SU_KIEN trong lib/don-hang.js) thì tự về giá sự kiện, hết ngày tự về giá cũ
  const plans = Object.keys(PRO).filter((id) => PRO[id].price || paypal).map((id) => {
    const { price, was, to } = webPrice(id);
    const usd = (n) => (paypal ? `${Number(n)} USD` : '');
    return {
      id, name: t.price.pro[id][0], amount: price ?? 0, price: price ? money(price) : '', was: was ? money(was) : '',
      sub: to ? t.price.event(to, PRO[id].may || 1) : t.price.pro[id][1],
      usd: usd(usdPro(paypal, id, price, was)), usdWas: was ? usd(usdOf(paypal, id)) : '',
    };
  });
  const zalo = `https://zalo.me/${site.zalo}`;
  const phone = site.phone.replace('+84 ', '0');
  const info = (f) => (f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null);
  const out = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <main className={s.page}>
      <Xem id="air" />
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
          {PLUGINS.map((p) => ({ ...p, ...p[lang], now: p.sale && priceNow(orders, p.id) })).map((x) => (
            <li key={x.code}>
              <article className={s.card}>
                <div className={s.shot}>
                  <img src={x.img} alt={x.alt} width="960" height="600" />
                  <span>{x.code}</span>
                  {(luot[x.id || 'airender'] || x.fresh) && (
                    <b>
                      {!isNew(x) && <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg>}
                      {isNew(x) ? t.store.fresh : t.store.downloads(luot[x.id || 'airender'])}
                    </b>
                  )}
                </div>
                <div className={s.body}>
                  <h2>{x.name}</h2>
                  <p>{x.text}</p>
                  <p className={s.plan}>
                    <span>{x.now?.left ? x.first : x.plan[0]}</span>
                    {!x.pro && <b>{x.sale ? <>{x.now.was && <><s>{money(x.now.was)}</s> </>}{money(x.now.price)}</> : x.was ? <><s>{money(x.was)}</s> {money(0)}</> : x.plan[1]}</b>}
                  </p>
                  <div className={s.pair2}>
                    <a className={s.cta} {...(x.pro ? { href: x.download } : x.free || x.sale ? { href: x.download.replace('#', `?lang=${lang}#`) } : { href: zalo, ...out })}>{x.buy}</a>
                    {x.group && site.zaloGroup && <a className={s.ghost} href={site.zaloGroup} {...out}>{t.store.group}</a>}
                  </div>
                  {x.trial && <a className={s.trial} href={zalo} {...out}>{x.trial}</a>}
                  <div className={s.links}>
                    <a href={x.detail.startsWith('/') ? `${x.detail}?lang=${lang}` : x.detail} {...(x.detail.startsWith('/') ? out : {})}>{t.store.detail}</a>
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
            {t.hero.small[0]}<a href="#goi">{t.hero.small[1]}</a>{t.hero.small[2]}
          </p>
        </div>
        <Compare lang={lang} />
      </section>

      <Phim className={s.filmBox}>
        <div className={`${s.row} ${s.film}`}>
          <Say x={t.show.film} />
          <video key={lang} src={`/images/plugin/ai-render-190-${lang}.mp4`} poster={`/images/plugin/ai-render-${lang}.webp`} aria-label={t.show.film[0]} width="960" height="960" controls playsInline preload="none" />
        </div>
      </Phim>

      <Gia className={s.price}>
        <div className={s.showHead}>
          <h2>{t.price.h2}</h2>
          <p>{t.price.lead}</p>
        </div>
        <div className={s.priceCols}>
          <div>
          <table>
            <thead>
              <tr><th scope="col">1001 AI Render Pro</th><th scope="col">{t.price.cols[0]}</th>{paypal && <th scope="col">{t.price.cols[1]}</th>}</tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}<small>{p.sub}</small></th>
                  <td>{p.price ? <b>{p.price}</b> : <small>{t.price.onlyPp}</small>}{p.was && <s>{p.was}</s>}</td>
                  {paypal && <td><b>{p.usd}</b>{p.usdWas && <s>{p.usdWas}</s>}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <Buy id="pro" name="1001 AI Render Pro" anchor="pro" lang={lang} open={Boolean(account)} zalo={zalo}
            plans={plans} />
          </div>
          <div>
            <h3>{t.price.waysH}</h3>
            <ol>{t.price.ways.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
        </div>
        <ul>{t.price.notes.map((x) => <li key={x}>{x}</li>)}</ul>
      </Gia>

      <section className={s.show} id="tinh-nang">
        <div className={s.showHead}>
          <h2>{t.show.h2}</h2>
          <p>{t.show.lead}</p>
        </div>

        <div className={s.row}>
          <Say x={t.show.match} />
          <Slide files={['tn-bam-khung', 'tn-bam-anh']} tags={t.show.matchTags} alts={t.show.matchTags} w={1400} h={1045} drag={t.show.drag} />
        </div>

        <div className={s.sync}>
          <Say x={t.show.sync} pro />
          {t.show.syncTags.map((tag, i) => (
            <figure key={tag}>
              <img src={`/images/plugin/tn-dong-bo-${i + 1}.webp`} alt={tag} width={i ? 900 : 1200} height={i ? 672 : 896} loading="lazy" />
              <figcaption>{tag}</figcaption>
            </figure>
          ))}
        </div>

        <div className={s.duo}>
          <div>
            <Slide files={['tn-doi-truoc', 'tn-doi-sau']} tags={[t.show.before, t.show.after]} alts={t.show.swapAlt} w={1376} h={768} drag={t.show.drag} start={29.5} top />
            <Say x={t.show.swap} pro />
          </div>
          <div>
            <Slide files={['tn-xoa-truoc', 'tn-xoa-sau']} tags={[t.show.before, t.show.after]} alts={t.show.eraseAlt} w={800} h={1000} drag={t.show.drag} start={42} top />
            <Say x={t.show.erase} pro />
          </div>
        </div>

        <div className={`${s.row} ${s.flip}`}>
          <Say x={t.show.big} pro />
          <Slide files={['tn-phong-truoc', 'tn-phong-sau']} tags={t.show.bigTags} alts={t.show.bigTags} w={1280} h={960} drag={t.show.drag} />
        </div>

        <p className={s.go}>
          <a className={s.cta} href="#tai-bo-cai">{t.show.get}</a>
          <a href="#goi">{t.show.compare}</a>
        </p>
      </section>

      <Tool lang={lang} />

      <section className={s.plans} id="goi">
        <div>
          <h2>{t.plans.h2}</h2>
          <p>{t.plans.lead}</p>
        </div>
        <table>
          <thead>
            <tr>{t.plans.cols.map((x) => <th key={x} scope="col">{x}</th>)}</tr>
          </thead>
          <tbody>
            {t.plans.rows.map(([name, ...has]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {has.map((v, i) => <td key={i}>{typeof v === 'string' ? v : v ? <Tick label={t.plans.yes} /> : <span className={s.none} role="img" aria-label={t.plans.no}>–</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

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
          {site.whatsapp && (
            <div>
              <dt>WhatsApp</dt>
              <dd><a href={`https://wa.me/${site.whatsapp}`} {...out}>{site.phone} (Hieu)</a></dd>
            </div>
          )}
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
