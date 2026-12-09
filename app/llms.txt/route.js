import { outsourceProjects } from '@/content/outsource';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { getDict } from '@/lib/dict';
import { getPosts } from '@/lib/journal';

export const dynamic = 'force-static';

export function GET() {
  const t = getDict('en');
  const u = `${site.url}/en`;
  const body = `# ${site.name} ${site.suffix}

> ${t.meta.description}

Architecture, interior design and fit-out studio in Ho Chi Minh City, Vietnam. Site languages: Vietnamese (/vi) and English (/en). A Vietnamese Markdown summary of the whole site is at ${site.url}/md; any page returns Markdown when requested with "Accept: text/markdown".

## Key pages
- [Home](${u}): studio overview
- [Services](${u}/services): interior design and build, deliverables per service
- [Outsource Design](${u}/services/rendering): 3D visualization for other design firms (${outsourceProjects.length} projects)
- [Process](${u}/process): design and construction steps, FAQ
- [Projects](${u}/projects): ${projects.length} selected projects
- [About](${u}/about): studio and founder
- [Journal](${u}/journal): ${getPosts('en').length} articles
- [Contact](${u}/contact): quote request form
- [Terms of use](${u}/terms)

## Projects
${projects.map((p) => `- [${p.en.title}](${u}/projects/${p.slug})${p.en.tagline ? `: ${p.en.tagline}` : ''}`).join('\n')}

## Journal
${getPosts('en').map((p) => `- [${p.title}](${u}/journal/${p.slug}): ${p.excerpt}`).join('\n')}

## Contact
- Phone / Zalo: ${site.phone}
- Email: ${site.email}
- Address: ${site.address.en}

## Agent access
- MCP server card: ${site.url}/.well-known/mcp/server-card.json
- MCP endpoint (Streamable HTTP, read-only tools): ${site.url}/api/mcp
- Sitemap: ${site.url}/sitemap.xml
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
