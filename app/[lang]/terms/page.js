import { PageHero } from '@/components/ui';
import { getDict } from '@/lib/dict';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDict(lang).terms;
  return pageMeta({ lang, path: '/terms', title: t.title, description: t.lead });
}

export default async function TermsPage({ params }) {
  const { lang } = await params;
  const t = getDict(lang).terms;
  return (
    <>
      <PageHero kicker={t.kicker} title={t.title} lead={t.lead} />
      <section className="wrap" style={{ paddingBottom: 'var(--section)' }}>
        <p className="story__body" style={{ marginTop: 0 }}>{t.updated}</p>
        {t.sections.map((s) => (
          <div key={s.h}>
            <h2 className="h3">{s.h}</h2>
            <p className="story__body">{s.p}</p>
          </div>
        ))}
      </section>
    </>
  );
}
