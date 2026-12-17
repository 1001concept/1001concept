/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Cho phép mở bản xem trước (npm run dev) từ điện thoại cùng mạng Wi-Fi. Không ảnh hưởng bản chính thức.
  allowedDevOrigins: ['192.168.1.40'],
  async headers() {
    const link = [
      '</llms.txt>; rel="describedby"; type="text/plain"',
      '</md>; rel="alternate"; type="text/markdown"',
      '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
      '</sitemap.xml>; rel="sitemap"; type="application/xml"',
    ].join(', ');
    return [
      ...['/', '/vi', '/en'].map((source) => ({ source, headers: [{ key: 'Link', value: link }, { key: 'Vary', value: 'Accept' }] })),
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
  async redirects() {
    return [{ source: '/', destination: '/vi', permanent: true }];
  },
};

export default nextConfig;
