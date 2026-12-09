import { Img } from '@/components/ui';

// Bố cục biên tập cho trang dự án (project.layout === 'editorial'):
//   ảnh mở đầu tràn màn hình + thanh mục lục → khối giới thiệu (hai ảnh + chữ)
//   → các khối không gian "hai ảnh + chữ" đổi bên luân phiên, xen giữa là ảnh tràn ngang có chữ.

function Pair({ images, alt, eager = false }) {
  return (
    <div className="ed-pair">
      {images.slice(0, 2).map((name, n) => (
        <figure key={name} data-reveal style={{ '--d': `${n * 0.12}s` }}>
          <Img name={name} alt={`${alt} ${n + 1}`} ratio="3 / 4" sizes="(min-width: 900px) 28vw, 50vw" priority={eager} />
        </figure>
      ))}
    </div>
  );
}

export default function ProjectEditorial({ project, lang, l }) {
  const t = project[lang];
  const chapters = project.sections.filter((s) => s.type !== 'band');
  const facts = [
    [l.location, t.location],
    [l.type, t.type],
    [l.area, project.area],
    [l.style, t.style],
    [l.year, project.year],
    [l.scope, t.scope?.join(' · ')],
  ].filter(([, v]) => v);

  let side = 0; // khối giới thiệu: ảnh bên trái; các khối sau đổi bên luân phiên
  let number = 0;

  return (
    <div className="ed">
      {/* 1. Ảnh mở đầu */}
      <section className="ed-hero" data-over-media>
        <div className="ed-hero__media">
          <Img name={project.hero} alt={t.title} priority sizes="100vw" />
        </div>
        <div className="ed-hero__text">
          <p className="ed-hero__kicker">{t.location}</p>
          <h1 className="ed-hero__title">{t.title}</h1>
          {t.tagline ? <p className="ed-hero__tag">{t.tagline}</p> : null}
        </div>
        <nav className="ed-hero__nav" aria-label={l.sections}>
          {chapters.map((c, i) => (
            <a key={c.vi.title} href={`#ed-${i + 1}`}>
              {c[lang].title}
            </a>
          ))}
        </nav>
      </section>

      {/* 2. Giới thiệu */}
      <section className="ed-block" id="ed-intro">
        <div className="wrap ed-block__grid">
          <Pair images={project.intro} alt={t.title} />
          <div className="ed-block__text" data-reveal style={{ '--d': '0.1s' }}>
            <h2 className="ed-block__title">{t.title}</h2>
            {t.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <dl className="ed-facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 3. Các khối không gian và ảnh tràn ngang */}
      {project.sections.map((s, i) => {
        if (s.type === 'band') {
          const text = s[lang]?.text || (i === 0 ? t.statement : '');
          return (
            <section key={`band-${s.image}`} className="ed-band">
              <Img name={s.image} alt={text || t.title} sizes="100vw" />
              {text ? (
                <p className="ed-band__text" data-reveal>
                  {text}
                </p>
              ) : null}
            </section>
          );
        }

        side += 1;
        number += 1;
        const c = s[lang];
        const alt = `${t.title} — ${c.title}`;
        const textFirst = side % 2 === 1;
        return (
          <section key={c.title} className="ed-block" id={`ed-${number}`}>
            <div className={`wrap ed-block__grid${textFirst ? ' ed-block__grid--flip' : ''}`}>
              <Pair images={s.images} alt={alt} />
              <div className="ed-block__text" data-reveal style={{ '--d': '0.1s' }}>
                <p className="ed-block__num">{String(number).padStart(2, '0')}</p>
                <h2 className="ed-block__title">{c.title}</h2>
                {c.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            {s.more?.length ? (
              <div className={`wrap ed-more ed-more--${s.more.length}`}>
                {s.more.map((name, n) => (
                  <figure key={name} data-reveal style={{ '--d': `${n * 0.1}s` }}>
                    <Img name={name} alt={`${alt} ${n + 3}`} ratio="4 / 5" sizes="(min-width: 900px) 30vw, 50vw" />
                  </figure>
                ))}
              </div>
            ) : null}
            {s.wide?.length ? (
              <div className="wrap ed-wide">
                {s.wide.map((name, n) => (
                  <figure key={name} data-reveal style={{ '--d': `${n * 0.1}s` }}>
                    <Img name={name} alt={`${alt} — ${n + 1}`} ratio="16 / 9" sizes="(min-width: 900px) 46vw, 100vw" />
                  </figure>
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
