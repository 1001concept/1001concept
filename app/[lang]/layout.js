import { Be_Vietnam_Pro, Cormorant_Garamond } from 'next/font/google';
import { notFound } from 'next/navigation';
import '../globals.css';
import Header from '@/components/Header';
import Reveal from '@/components/Reveal';
import SmoothScroll from '@/components/SmoothScroll';
import WebMcp from '@/components/WebMcp';
import { ContactDock, Footer } from '@/components/Chrome';
import { locales, site } from '@/content/site';
import { getDict } from '@/lib/dict';

const serif = Cormorant_Garamond({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport = {
  themeColor: '#f6f2ec',
  colorScheme: 'light',
};

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const dict = getDict(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.title, template: `%s — ${site.name}` },
    description: dict.meta.description,
    // Biểu tượng tab: favicon.ico cho trình duyệt cũ / điện thoại,
    // icon.svg tự đổi nét đen ↔ trắng theo giao diện sáng / tối của trình duyệt.
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        // bản lớn cho Google Tìm kiếm (Google cần ảnh vuông, cạnh là bội số của 48)
        { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-icon.png',
    },
    openGraph: {
      type: 'website',
      siteName: `${site.name} ${site.suffix}`,
      locale: lang === 'vi' ? 'vi_VN' : 'en_US',
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!locales.includes(lang)) notFound();
  const dict = getDict(lang);

  const orgId = `${site.url}/#organization`;
  const address = {
    '@type': 'PostalAddress',
    streetAddress: site.address[lang],
    addressLocality: site.city[lang],
    postalCode: site.postalCode,
    addressCountry: 'VN',
  };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: `${site.name} ${site.suffix}`,
        url: site.url,
        logo: `${site.url}/icon-192.png`,
        email: site.email,
        telephone: site.phoneHref,
        address,
        sameAs: site.social.map((s) => s.href),
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: site.phone, email: site.email, availableLanguage: ['vi', 'en'] },
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: site.url,
        name: `${site.name} ${site.suffix}`,
        inLanguage: lang,
        publisher: { '@id': orgId },
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${site.url}/#service`,
        name: `${site.name} ${site.suffix}`,
        url: site.url,
        telephone: site.phoneHref,
        email: site.email,
        address,
        description: dict.meta.description,
        parent: { '@id': orgId },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: dict.services.title,
          itemListElement: dict.services.items.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.name, description: s.summary, provider: { '@id': orgId } },
          })),
        },
      },
    ],
  };

  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}" }} />
      </head>
      <body>
        <a className="skip" href="#main">
          {dict.nav.skip}
        </a>
        <Header lang={lang} nav={dict.nav} />
        <main id="main">{children}</main>
        <Footer lang={lang} dict={dict} />
        {/* Chatbot AI chỉ hiện khi đã có khóa ANTHROPIC_API_KEY trong biến môi trường */}
        <ContactDock dict={dict} lang={lang} chat={Boolean(process.env.ANTHROPIC_API_KEY)} />
        <Reveal />
        <WebMcp
          lang={lang}
          site={{ contact: { phone: site.phone, zalo: `https://zalo.me/${site.zalo}`, email: site.email, address: site.address[lang], hours: site.hours[lang] } }}
        />
        <SmoothScroll />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
