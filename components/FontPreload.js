// Tải sớm bốn file phông chính để chữ không đổi kiểu lúc vừa mở trang. Khai báo phông ở app/fonts.css.
export default function FontPreload({ vi = true }) {
  return ['bv-400-la', 'cg-500-la', ...(vi ? ['bv-400-vi', 'cg-500-vi'] : [])].map((f) => (
    <link key={f} rel="preload" href={`/fonts/app/${f}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
  ));
}
