import { notFound } from 'next/navigation';
import ProjectGrid from '@/components/ProjectGrid';
import { CtaBand, PageHero } from '@/components/ui';
import { categories, projects } from '@/content/projects';
import { site } from '@/content/site';
import { getDict } from '@/lib/dict';
import { pageMeta } from '@/lib/seo';
import { trangMeta } from '@/lib/seo-trang';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return pageMeta({ lang, path: '/projects', ...trangMeta('projects', lang) });
}

export default async function ProjectsPage({ params }) {
  const { lang } = await params;
  const dict = getDict(lang);
  if (!site.showProjects) notFound();
  const t = dict.projects;

  return (
    <>
      <PageHero kicker={t.kicker} title={t.title} lead={t.lead} />

      <section id="all" className="section" aria-label={t.kicker}>
        <div className="wrap">
          <ProjectGrid
            projects={projects}
            categories={categories}
            lang={lang}
            labels={{ filter: t.filter, count: t.count, view: dict.cta.viewProject }}
          />
        </div>
      </section>

      <CtaBand lang={lang} dict={dict} />
    </>
  );
}
