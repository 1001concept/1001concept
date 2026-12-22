// Danh sách plugin ở đầu trang tải. Thêm plugin mới: thêm một mục vào đây.
// - code: chữ viết tắt ở góc ảnh; img: ảnh 16:10 trong /public; plan: dòng gói và giá.
// - buy: nút chính (để trống thì dùng Zalo), group: nút nhóm Zalo, trial: nút dùng thử.
// - Chữ hiển thị có hai bản: vi và en.
// - free: plugin miễn phí, không cần key nhưng phải điền thông tin mới tải được. File nằm trong bo-cai-mien-phi/, ra bản mới thì thay file.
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
  {
    code: 'DOR',
    name: '1001 Door',
    img: '/images/plugin/door-the.webp',
    vi: {
      text: 'Chọn kiểu cửa, bấm vào tường là cửa tự khoét lỗ, dựng khung, cánh và tay nắm.',
      alt: 'Các mẫu cửa hiện đại và cổ điển tạo bằng 1001 Door',
      plan: ['1 key cho 1 máy', 'Liên hệ'],
      buy: 'Nhắn Zalo',
      trial: 'Đăng ký dùng thử 3 ngày',
    },
    en: {
      text: 'Pick a door style, click the wall, and it cuts the opening and builds frame, leaf and handle.',
      alt: 'Modern and classic doors made with 1001 Door',
      plan: ['1 key per computer', 'Contact us'],
      buy: 'Message on Zalo',
      trial: 'Ask for a 3-day trial',
    },
    id: 'door',
    detail: '/tai-plugin/door',
    download: '/tai-plugin/door#tai-cua',
  },
  {
    code: 'MLD',
    name: '1001 Moulding',
    img: '/images/plugin/moulding-the.webp',
    vi: {
      text: 'Thư viện 38 mẫu phào chỉ. Bấm vào cạnh là phào chạy dọc, tự cắt góc; hoặc vẽ thủ công theo đường bất kỳ.',
      alt: 'Cửa sổ 1001 Moulding và phào chân tường, phào trần dựng trong SketchUp',
      plan: ['1 key cho 1 máy', 'Liên hệ'],
      buy: 'Nhắn Zalo',
      trial: 'Đăng ký dùng thử 3 ngày',
    },
    en: {
      text: 'A library of 38 moulding profiles. Click an edge and it runs along it with mitred corners, or draw it by hand along any path.',
      alt: '1001 Moulding window with skirting and cornice built in SketchUp',
      plan: ['1 key per computer', 'Contact us'],
      buy: 'Message on Zalo',
      trial: 'Ask for a 3-day trial',
    },
    id: 'moulding',
    detail: '/tai-plugin/moulding',
    download: '/tai-plugin/moulding#tai-phao',
  },
  {
    code: 'LED',
    name: '1001SMARTLED',
    img: '/images/plugin/smartled-the.webp',
    free: true,
    vi: {
      text: 'Bấm vào trần là có đèn, tự khoét lỗ. Đèn LED hắt trần, hắt vách chạy hết cạnh chỉ với một lần bấm.',
      alt: 'Trần giật cấp có LED hắt, đèn âm trần và panel tạo bằng 1001SMARTLED',
      plan: ['Không cần key', 'Miễn phí'],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'Click the ceiling and the light is in, hole cut. Cove and wall-wash LED runs a whole edge in one click.',
      alt: 'Dropped ceiling with cove light, downlights and a panel made with 1001SMARTLED',
      plan: ['No key needed', 'Free'],
      buy: 'Free download',
    },
    id: 'led',
    detail: '/tai-plugin/led',
    download: '/tai-plugin/led#tai-led',
  },
];
