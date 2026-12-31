// Tiêu đề và mô tả hiện trên Google cho các trang chính. Chỉ dùng cho thẻ <title> và mô tả,
// không đổi chữ khách nhìn thấy trên trang. Tiêu đề tự nối thêm " — 1001CONCEPT".
export const TRANG = {
  home: {
    vi: ['Thiết kế, thi công nội thất tại TP.HCM', '1001Concept thiết kế và thi công nội thất căn hộ, nhà phố, biệt thự tại TP. Hồ Chí Minh. Một nhóm làm từ mặt bằng, phối cảnh 3D đến hoàn thiện.'],
    en: ['Interior design & build in Ho Chi Minh City', '1001Concept designs and builds interiors for apartments, townhouses and villas in Ho Chi Minh City, from layout and 3D visuals to the finished home.'],
  },
  projects: {
    vi: ['Dự án thiết kế nội thất căn hộ, biệt thự', 'Các dự án nội thất nhà ở của 1001Concept tại TP. Hồ Chí Minh: căn hộ từ 75 m² đến 386 m² và biệt thự, kèm hình ảnh và diện tích từng nhà.'],
    en: ['Apartment & villa interior design projects', 'Residential interiors by 1001Concept in Ho Chi Minh City: apartments from 75 m² to 386 m² and villas, with images and floor area for each home.'],
  },
  services: {
    vi: ['Thiết kế, thi công nội thất căn hộ, nhà phố', 'Thiết kế và thi công nội thất căn hộ, duplex, penthouse, nhà phố, biệt thự: mặt bằng, phối cảnh 3D, vật liệu, đồ đặt riêng và thi công hoàn thiện.'],
    en: ['Interior design and build services', 'Interior design and build for apartments, duplexes, penthouses, townhouses and villas: layout, 3D visuals, materials, bespoke furniture and fit-out.'],
  },
  process: {
    vi: ['Quy trình thiết kế, thi công nội thất', 'Từng bước thiết kế và thi công nội thất tại 1001Concept: bạn nhận gì, cần quyết định điều gì, phí thiết kế tính ra sao và dự án kéo dài bao lâu.'],
    en: ['Interior design and build process', 'Each step of design and construction at 1001Concept: what you receive, what you need to decide, how fees are calculated and how long a project takes.'],
  },
  about: {
    vi: ['Về studio nội thất tại TP.HCM', '1001Concept là đơn vị kiến trúc, thiết kế nội thất và thi công tại TP. Hồ Chí Minh. Đọc về triết lý thiết kế và cách studio làm việc.'],
    en: ['About our interior studio in Ho Chi Minh City', '1001Concept is an architecture, interior design and construction practice in Ho Chi Minh City. Read about our design philosophy and how we work.'],
  },
  journal: {
    vi: ['Kinh nghiệm thiết kế nội thất', 'Kinh nghiệm chọn vật liệu, ánh sáng và bố trí nội thất cho căn hộ, nhà phố, viết từ công việc thiết kế của studio 1001Concept.'],
    en: ['Interior design journal', 'Notes on materials, lighting and layout for apartments and townhouses, written from the design work of 1001Concept.'],
  },
  contact: {
    vi: ['Liên hệ tư vấn thiết kế nội thất', 'Kể cho 1001Concept nghe về ngôi nhà của bạn qua Zalo hoặc điện thoại +84 77 504 8557. Studio phản hồi trong ngày làm việc.'],
    en: ['Contact our interior designers', 'Tell 1001Concept about your home over Zalo or by phone, +84 77 504 8557. We reply within one working day.'],
  },
};

TRANG.rendering = {
  vi: ['Dựng phối cảnh 3D nội thất cho doanh nghiệp', 'Dịch vụ thiết kế 3D không gian cho công ty thiết kế, đơn vị thi công nội thất và kiến trúc cần phối cảnh để trình bày với khách hàng.'],
  en: ['3D interior visualisation for businesses', '3D visualisation for interior design firms, contractors and architects who need clear images to present to their clients.'],
};

export const trangMeta = (key, lang) => {
  const [title, description] = TRANG[key][lang] || TRANG[key].vi;
  return { title, description };
};

// Dự án: "KIM HOUSE: nội thất nhà ở 139 m² tại TP.HCM". Lấy từ dữ liệu có sẵn, thiếu trường nào thì bỏ trường đó.
export function projectMeta(project, lang) {
  const t = project[lang];
  const vi = lang === 'vi';
  const type = t.type ? t.type.toLowerCase().replace('villa', vi ? 'biệt thự' : 'villa') : vi ? 'nhà ở' : 'home';
  const place = (t.location || '').replace('TP. Hồ Chí Minh', 'TP.HCM');
  const title = vi
    ? `${t.title}: nội thất ${type}${project.area ? ` ${project.area}` : ''}${place ? `, ${place}` : ''}`
    : `${t.title}: ${project.area ? `${project.area} ` : ''}${type} interior${place ? `, ${place}` : ''}`;
  const intro = (t.intro || []).join(' ');
  const tag = (t.tagline || '').replace(/([^.!?])$/, '$1.');
  const text = `${tag} ${intro}`.trim().replaceAll('TP. Hồ Chí Minh', 'TP.HCM');
  return { title, description: cut(text) };
}

// Cắt ở cuối câu gần nhất, không thì ở ranh giới từ.
function cut(text, max = 160) {
  if (text.length <= max) return text;
  const s = text.slice(0, max);
  const end = s.lastIndexOf('. ');
  return end > 80 ? s.slice(0, end + 1) : `${s.slice(0, s.lastIndexOf(' ')).replace(/[,;:]$/, '')}…`;
}

export function breadcrumb(url, lang, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${url}/${lang}${path}` })),
  };
}
