import { outsourceProjects } from '@/content/outsource';
import { projects } from '@/content/projects';
import { locales, site } from '@/content/site';
import { getPosts } from '@/lib/journal';
import { SEO, pluginLinks } from '@/lib/seo-plugin';

const PAGES = ['', '/projects', '/services', '/services/rendering', '/process', '/about', '/journal', '/contact', '/terms'].filter(
  (path) => site.showProjects || path !== '/projects',
);

export default function sitemap() {
  const built = new Date();
  const postDates = Object.fromEntries(getPosts('vi').map((p) => [`/journal/${p.slug}`, new Date(p.date)]));
  const paths = [
    ...PAGES,
    ...(site.showProjects ? projects.map((p) => `/projects/${p.slug}`) : []),
    ...outsourceProjects.map((p) => `/services/rendering/${p.slug}`),
    ...getPosts('vi').map((p) => `/journal/${p.slug}`),
  ];
  const plugins = Object.keys(SEO).flatMap((id) => {
    const links = pluginLinks(id);
    return locales.map((l) => ({
      url: `${site.url}${links[l]}`,
      lastModified: built,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: { languages: { vi: `${site.url}${links.vi}`, en: `${site.url}${links.en}` } },
    }));
  });
  return locales.flatMap((lang) =>
    paths.map((path) => ({
      url: `${site.url}/${lang}${path}`,
      lastModified: postDates[path] || built,
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`])),
      },
    })),
  ).concat(plugins);
}
