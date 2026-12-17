import { ready } from '@/lib/key-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!ready()) return new Response('Not found', { status: 404 });
  return Response.json(
    {
      id: '/quan-ly-key',
      name: 'Duyệt key 1001',
      short_name: 'Duyệt key',
      lang: 'vi',
      start_url: '/quan-ly-key',
      scope: '/quan-ly-key',
      display: 'standalone',
      background_color: '#262422',
      theme_color: '#262422',
      icons: [
        { src: '/images/app/key-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/images/app/key-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
}
