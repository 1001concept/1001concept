import '../fonts.css';
import '../globals.css';
import FontPreload from '@/components/FontPreload';


export const viewport = { themeColor: '#f6f2ec', colorScheme: 'light' };

// Trang nội bộ: không nằm trong menu, sitemap hay kết quả tìm kiếm
export const metadata = {
  title: 'Tải 1001 AI Render',
  description: 'Plugin render AI cho SketchUp, dùng nội bộ 1001Concept.',
  robots: { index: false, follow: false },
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
