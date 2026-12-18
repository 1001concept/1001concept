// Danh sách plugin ở đầu trang tải. Thêm plugin mới: thêm một mục vào đây.
// - code: chữ viết tắt ở góc ảnh; img: ảnh 16:10 trong /public; plan: dòng gói và giá.
// - buy: nút chính (để trống thì dùng Zalo), group: nút nhóm Zalo, trial: nút dùng thử.
// - Chữ hiển thị có hai bản: vi và en.
// - detail: link xem chi tiết; download: link tải ('#tai-bo-cai' mở hộp tải của 1001 AI Render).
export const PLUGINS = [
  {
    code: 'AIR',
    name: '1001 AI Render',
    img: '/images/plugin/ho-boi-anh.webp',
    group: true,
    vi: {
      text: 'Góc nhìn đang mở trong SketchUp thành ảnh phối cảnh 2K, 4K.',
      alt: 'Biệt thự có hồ bơi render bằng 1001 AI Render',
      plan: ['1 key cho 1 máy', 'Liên hệ'],
      buy: 'Nhắn Zalo',
      trial: 'Đăng ký dùng thử 3 ngày',
    },
    en: {
      text: 'Turns the view open in SketchUp into a 2K or 4K visual.',
      alt: 'Villa with a pool rendered with 1001 AI Render',
      plan: ['1 key per computer', 'Contact us'],
      buy: 'Message on Zalo',
      trial: 'Ask for a 3-day trial',
    },
    detail: '#tai',
    download: '#tai-bo-cai',
  },
];
