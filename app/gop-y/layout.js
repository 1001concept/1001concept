import '../fonts.css';
import '../globals.css';
import FontPreload from '@/components/FontPreload';


export const viewport = { themeColor: '#f6f2ec', colorScheme: 'light' };

// Trang gửi link trong nhóm và trong plugin: không nằm trong menu hay kết quả tìm kiếm
export const metadata = {
  title: 'Góp ý 1001 AI Render',
  description: 'Báo lỗi và góp ý cho plugin SketchUp của 1001Concept.',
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
