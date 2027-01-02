import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { money, priceNow, usdOf } from '@/lib/don-hang';
import { readAll } from '@/lib/key-server';
import { Buy } from '../Mua';
import { Xem } from '../Xem';
import { Download } from '../TaiPlugin';
import { PLUGINS } from '../plugins';
import { pluginMeta } from '@/lib/seo-plugin';
import { TEXT, pickLang } from '../text';
import s from '../tai.module.css';
import d from '../detail.module.css';

export const dynamic = 'force-dynamic';

// Trang riêng của từng plugin (door, moulding, led, ceiling, uvmap, smax, tile, cad): ảnh, giá, nút nhắn Zalo, điểm nổi bật, bước cài, nút tải
const OWN = { door: '1001 Door', moulding: '1001 Moulding', led: '1001SMARTLED', ceiling: '1001 SmartCeiling', uvmap: '1001 UV Map', smax: '1001 SMAX2SU', tile: '1001 SmartTile', cad: '1001CAD2SU' };

export async function generateMetadata({ params, searchParams }) {
  const { id } = await params;
  const lang = pickLang((await searchParams)?.lang);
  return Object.hasOwn(OWN, id) ? pluginMeta(lang, id) : { title: TEXT[lang].title };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  if (!downloadReady() || !Object.hasOwn(OWN, id)) notFound();
  const lang = pickLang((await searchParams)?.lang);
  const t = TEXT[lang];
  const o = t.own[id];
  const u = t.detail;
  const plugin = PLUGINS.find((p) => p.id === id);
  const card = plugin[lang];
  const free = plugin.free; // miễn phí: nút chính mở form tải thay cho nút Zalo
  const f = (await newest())[id];
  const zalo = `https://zalo.me/${site.zalo}`;
  const out = { target: '_blank', rel: 'noopener noreferrer' };
  const sale = plugin.sale && priceNow(await readAll('don'), id);
  const bank = sale ? await readAll('ngan-hang') : {};
  const canPay = sale && Boolean(bank.account); // chưa nhập tài khoản nhận tiền thì mời nhắn Zalo
  const cost = sale ? <>{sale.was && <><s>{money(sale.was)}</s> </>}{money(sale.price)}</> : plugin.was ? <><s>{money(plugin.was)}</s> {money(0)}</> : card.plan[1];
  const main = free || canPay ? { href: `#tai-${o.anchor}` } : { href: zalo, ...out };

  return (
    <main className={`${s.page} ${d.page}`} id={o.anchor}>
      <Xem id={id} />
      <header className={d.head}>
        <div className={d.top}>
          <a href={`/${lang}`} className={d.logo}>
            <Logo id="logo-tai" />
          </a>
          <div className={d.langs} role="group" aria-label={t.langLabel} lang="en">
            <a href="?lang=vi" aria-current={lang === 'vi' ? 'true' : undefined} hrefLang="vi">VI</a>
            <a href="?lang=en" aria-current={lang === 'en' ? 'true' : undefined} hrefLang="en">EN</a>
          </div>
        </div>
        <a className={d.back} href={`/tai-plugin?lang=${lang}`}>{u.all}</a>
      </header>

      <div className={d.body}>
        <div className={d.wrap}>
          <section className={d.hero}>
            <div className={d.media}>
              {o.video
                ? <video key={o.video} src={o.video} poster={o.img} aria-label={o.imgAlt} width="1120" height="630" controls playsInline preload="metadata" />
                : <img src={o.img} alt={o.imgAlt} />}
            </div>
            <div className={d.info}>
              <h1>{OWN[id]}</h1>
              <p className={d.sub}>{o.tag}</p>
              <p className={d.desc}>{o.lead}</p>
              <div className={d.plan}><span>{sale?.left ? card.first : card.plan[0]}</span><b>{cost}</b></div>
              <a className={d.buy} {...main}>{card.buy}</a>
              {card.trial && <a className={d.trial} href={zalo} {...out}>{card.trial}</a>}
            </div>
          </section>

          <section className={d.section}>
            <h2>{u.does}</h2>
            <ul className={d.cards}>
              {o.points.map(([h, text], i) => (
                <li key={h}>
                  <span className={d.ic} aria-hidden="true">{i + 1}</span>
                  <b>{h}</b>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
            <p className={d.need}><b>{u.need}</b> {u.needText}</p>
          </section>

          <section className={d.section}>
            <h2>{u.how}</h2>
            <ol className={d.steps}>
              {o.steps.map(([h, text]) => (
                <li key={h}>
                  <b>{h}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className={d.dlbar} id={`tai-${o.anchor}`}>
            <p><b>{sale ? u.sale : free ? u.free : u.pre}</b> – {sale ? (bank.paypal ? u.salePaypal : u.saleNote) : free ? u.freeNote : u.preNote}</p>
            <div className={d.dl}>
              {sale ? <Buy id={id} name={OWN[id]} anchor={o.anchor} lang={lang} open={canPay} price={money(sale.price)} usd={bank.paypal && usdOf(bank.paypal, id)} zalo={zalo} version={f?.version} /> : <Download own={f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null} lang={lang} mode={id} name={OWN[id]} anchor={o.anchor} free={free} />}
            </div>
          </div>
        </div>
      </div>

      <div className={d.sticky}>
        <div>
          <p><b>{OWN[id]}</b>{cost}</p>
          <a className={d.buy} {...main}>{card.buy}</a>
        </div>
      </div>
    </main>
  );
}
