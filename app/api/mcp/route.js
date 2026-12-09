import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { siteKnowledge } from '@/lib/chat-knowledge';

// Máy chủ MCP tối giản (Streamable HTTP, không trạng thái, chỉ đọc).
export const dynamic = 'force-dynamic';

const TOOLS = [
  {
    name: 'get_studio_overview',
    description: 'Markdown summary of the studio: services, process, FAQ, projects and contact details (Vietnamese).',
    inputSchema: { type: 'object', properties: {} },
    run: () => siteKnowledge(),
  },
  {
    name: 'get_contact_info',
    description: 'Phone, Zalo, email, address, opening hours and the quote-request page.',
    inputSchema: { type: 'object', properties: {} },
    run: () =>
      JSON.stringify({
        phone: site.phone,
        zalo: `https://zalo.me/${site.zalo}`,
        email: site.email,
        address: site.address.en,
        hours: site.hours.en,
        quoteForm: `${site.url}/en/contact`,
      }),
  },
  {
    name: 'list_projects',
    description: 'List the studio\'s selected projects with their page URLs.',
    inputSchema: { type: 'object', properties: { lang: { type: 'string', enum: ['vi', 'en'], default: 'en' } } },
    run: ({ lang }) => {
      const l = lang === 'vi' ? 'vi' : 'en';
      return JSON.stringify(projects.map((p) => ({ title: p[l].title, type: p[l].type, location: p[l].location, url: `${site.url}/${l}/projects/${p.slug}` })));
    },
  },
];

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id' };

function handle(msg) {
  const { id, method, params } = msg;
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  if (id === undefined) return null; // thông báo, không cần trả lời
  switch (method) {
    case 'initialize':
      return ok({ protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: { listChanged: false } }, serverInfo: { name: '1001concept-website', version: '1.0.0' } });
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: TOOLS.map(({ run, ...t }) => t) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params?.name);
      if (!tool) return err(-32602, 'Unknown tool');
      return ok({ content: [{ type: 'text', text: tool.run(params?.arguments || {}) }] });
    }
    default:
      return err(-32601, 'Method not found');
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: CORS });
  }
  const batch = Array.isArray(body);
  const out = (batch ? body : [body]).map(handle).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202, headers: CORS });
  return Response.json(batch ? out : out[0], { headers: CORS });
}

export function GET() {
  return new Response('Method Not Allowed', { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS' } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
