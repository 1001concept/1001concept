import { imageSrc } from '@/content/images';
import { site } from '@/content/site';

// Tạo metadata cho từng trang, kèm liên kết phiên bản ngôn ngữ còn lại
// và ảnh hiện ra khi chia sẻ link (Facebook, Zalo).
export function pageMeta({ lang, path = '', title, description, image = 'kim-house-21', type = 'website' }) {
  const images = [{ url: imageSrc(image, 1200), alt: title || site.name }];
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { vi: `/vi${path}`, en: `/en${path}`, 'x-default': `/vi${path}` },
    },
    openGraph: { type, siteName: `${site.name} ${site.suffix}`, locale: lang === 'vi' ? 'vi_VN' : 'en_US', title, description, url: `/${lang}${path}`, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
