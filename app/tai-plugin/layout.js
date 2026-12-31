import '../fonts.css';
import '../globals.css';
import FontPreload from '@/components/FontPreload';
import { site } from '@/content/site';


export const viewport = { themeColor: '#f6f2ec', colorScheme: 'light' };

// Trang bán plugin: cho Google tìm thấy từ 31/12/2026; tiêu đề, mô tả từng trang ở lib/seo-plugin.js
export const metadata = {
  title: 'Tải 1001 AI Render',
  description: 'Plugin render AI cho SketchUp của 1001Concept.',
  metadataBase: new URL(site.url),
  referrer: 'no-referrer',
  icons: { icon: '/icon.svg' },
};

export default function Layout({ children }) {
  return (
    <html lang="vi">
      <head>
        <FontPreload />
      </head>
      <body>{children}</body>
    </html>
  );
}
