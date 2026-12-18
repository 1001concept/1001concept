// Danh sách plugin ở đầu trang tải. Thêm plugin mới: thêm một mục vào đây.
// - code: chữ viết tắt ở góc ảnh; img: ảnh 16:10 trong /public; plan: dòng gói và giá.
// - buy: nút chính (để trống thì dùng Zalo), group: nút nhóm Zalo, trial: nút dùng thử.
// - detail: link xem chi tiết; download: link tải ('#tai-bo-cai' mở hộp tải của 1001 AI Render).
export const PLUGINS = [
  {
    code: 'AIR',
    name: '1001 AI Render',
    text: 'Góc nhìn đang mở trong SketchUp thành ảnh phối cảnh 2K, 4K.',
    img: '/images/plugin/ho-boi-anh.webp',
    alt: 'Biệt thự có hồ bơi render bằng 1001 AI Render',
    plan: ['1 key cho 1 máy', 'Liên hệ'],
    buy: 'Nhắn Zalo',
    group: true,
    trial: 'Đăng ký dùng thử 3 ngày',
    detail: '#tai',
    download: '#tai-bo-cai',
  },
];
