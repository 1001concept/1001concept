import { Be_Vietnam_Pro, Cormorant_Garamond } from 'next/font/google';
import '../globals.css';

const serif = Cormorant_Garamond({ subsets: ['latin', 'vietnamese'], weight: ['400', '500'], variable: '--font-serif', display: 'swap' });
const sans = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });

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
    <html lang="vi" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
