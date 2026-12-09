import { site } from '@/content/site';

export const dynamic = 'force-static';

// MCP Server Card (SEP-1649)
export function GET() {
  const card = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
    name: 'com.1001concept/website',
    title: `${site.name} ${site.suffix}`,
    description: 'Read-only information about 1001CONCEPT VIETNAM, an architecture and interior design studio in Ho Chi Minh City: services, projects, process and contact details.',
    version: '1.0.0',
    websiteUrl: site.url,
    endpoint: `${site.url}/api/mcp`,
    transport: { type: 'streamable-http', url: `${site.url}/api/mcp` },
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
  };
  return Response.json(card, { headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' } });
}
