import { site } from '@/content/site';
import { siteKnowledge } from '@/lib/chat-knowledge';
import { getPost } from '@/lib/journal';

export const dynamic = 'force-dynamic';

// Phản hồi Markdown khi agent gửi "Accept: text/markdown" (middleware chuyển hướng nội bộ về đây).
export function GET(request) {
  const path = new URL(request.url).searchParams.get('path') || '/';
  const m = path.match(/^\/(vi|en)\/journal\/([a-z0-9-]+)$/);
  const post = m ? getPost(m[1], m[2]) : null;
  const body = post
    ? `# ${post.title}\n\n${post.date}\n\n${post.content}\n`
    : `<!-- Source page: ${site.url}${path} -->\n${siteKnowledge()}\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept', 'Cache-Control': 'public, max-age=600', 'x-markdown-tokens': String(Math.ceil(body.length / 4)) },
  });
}
