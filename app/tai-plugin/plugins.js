// Danh sách plugin ở đầu trang tải. Thêm plugin mới: thêm một mục vào đây.
// - code: chữ viết tắt ở góc ảnh; img: ảnh 16:10 trong /public; plan: dòng gói và giá.
// - buy: nút chính (để trống thì dùng Zalo), group: nút nhóm Zalo, trial: nút dùng thử.
// - Chữ hiển thị có hai bản: vi và en.
// - free: plugin miễn phí, không cần key nhưng phải điền thông tin mới tải được. File nằm trong bo-cai-mien-phi/, ra bản mới thì thay file. was: giá gốc gạch ngang, giá hiện tại là 0đ.
// - first: dòng gói khi còn giá cho những lượt mua đầu (first, slots trong PAID).
// - sale: plugin bán trả một lần, không cần key; giá lấy từ PAID trong lib/don-hang.js, nút chính mở trang mua.
// - pro: có bản Classic miễn phí và Pro trả phí; trang không ghi giá Pro, khách xem trong plugin.
// - detail: link xem chi tiết; download: link tải ('#tai-bo-cai' mở hộp tải của 1001 AI Render).
export const PLUGINS = [
  {
    code: 'AIR',
    name: '1001 AI Render',
    img: '/images/plugin/ho-boi-anh.webp',
    group: true,
    pro: true,
    vi: {
      text: 'Góc nhìn đang mở trong SketchUp thành ảnh phối cảnh. Classic miễn phí 30 ảnh mỗi ngày.',
      alt: 'Biệt thự có hồ bơi render bằng 1001 AI Render',
      plan: ['Classic miễn phí', ''],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'Turns the view open in SketchUp into a photorealistic visual. Classic is free, 30 images a day.',
      alt: 'Villa with a pool rendered with 1001 AI Render',
      plan: ['Classic is free', ''],
      buy: 'Download',
    },
    detail: '#tai',
    download: '#tai-bo-cai',
  },
  {
    code: 'TIL',
    name: '1001 SmartTile',
    img: '/images/plugin/smarttile-the.webp',
    free: true,
    was: 79000,
    vi: {
      text: 'Bấm vào sàn hoặc tường là lát xong gạch, sàn gỗ. 6 mẫu lát, dùng được ảnh gạch của bạn, có số viên cần mua.',
      alt: 'Căn phòng có sàn gỗ xương cá và tường ốp gạch thẻ lát bằng 1001 SmartTile',
      plan: ['Giảm 100%', ''],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'Click a floor or wall and it is tiled. 6 patterns, your own tile photos, and the number of tiles to buy.',
      alt: 'Room with a herringbone timber floor and a brick-tiled wall laid with 1001 SmartTile',
      plan: ['100% off', ''],
      buy: 'Free download',
    },
    id: 'tile',
    detail: '/tai-plugin/tile',
    download: '/tai-plugin/tile#tai-gach',
  },
  {
    code: 'CLG',
    name: '1001 SmartCeiling',
    img: '/images/plugin/smartceiling-the.webp',
    sale: true,
    vi: {
      text: 'Bấm vào phòng là có trần giật cấp kèm khe hắt sáng. 12 mẫu trần, bấm vào trần có sẵn là đổi sang mẫu khác.',
      alt: 'Phòng khách với trần giật cấp và khe hắt sáng dựng bằng 1001 SmartCeiling',
      plan: ['Cho 1 máy', ''],
      first: '30 lượt mua đầu tiên',
      buy: 'Mua và tải',
    },
    en: {
      text: 'Click a room and get a tray ceiling with cove lighting. 12 designs, and one click swaps a ceiling you already placed.',
      alt: 'Living room with a tray ceiling and cove light made with 1001 SmartCeiling',
      plan: ['1 computer', ''],
      first: 'First 30 buyers',
      buy: 'Buy and download',
    },
    id: 'ceiling',
    detail: '/tai-plugin/ceiling',
    download: '/tai-plugin/ceiling#tai-tran',
  },
  {
    code: 'LED',
    name: '1001SMARTLED',
    img: '/images/plugin/smartled-the-2.webp',
    sale: true,
    vi: {
      text: 'Bấm vào trần là có đèn, tự khoét lỗ. Đèn LED hắt trần, hắt vách chạy hết cạnh chỉ với một lần bấm.',
      alt: 'Trần giật cấp có LED hắt và ba đèn âm trần đặt bằng 1001SMARTLED',
      plan: ['Cho 1 máy', ''],
      buy: 'Mua và tải',
    },
    en: {
      text: 'Click the ceiling and the light is in, hole cut. Cove and wall-wash LED runs a whole edge in one click.',
      alt: 'Dropped ceiling with cove light and three downlights placed with 1001SMARTLED',
      plan: ['1 computer', ''],
      buy: 'Buy and download',
    },
    id: 'led',
    detail: '/tai-plugin/led',
    download: '/tai-plugin/led#tai-led',
  },
  {
    code: 'C2S',
    name: '1001CAD2SU',
    img: '/images/plugin/cad2su-the.webp',
    free: true,
    was: 59000,
    vi: {
      text: 'Mở DWG, DXF trong SketchUp, không cần AutoCAD. Chọn nét rồi xóa, làm sạch, đưa vào.',
      alt: 'Mặt bằng CAD còn nét thừa bên trái và mặt bằng sạch trong SketchUp bên phải',
      plan: ['Giảm 100%', ''],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'Open DWG and DXF in SketchUp, no AutoCAD needed. Delete stray lines, clean up, import.',
      alt: 'CAD plan with stray lines on the left and the clean plan in SketchUp on the right',
      plan: ['100% off', ''],
      buy: 'Free download',
    },
    id: 'cad',
    detail: '/tai-plugin/cad',
    download: '/tai-plugin/cad#tai-cad',
  },
  {
    code: 'DOR',
    name: '1001 Door',
    img: '/images/plugin/door-the.webp',
    free: true,
    was: 79000,
    vi: {
      text: 'Chọn kiểu cửa, bấm vào tường là cửa tự khoét lỗ, dựng khung, cánh và tay nắm.',
      alt: 'Các mẫu cửa hiện đại và cổ điển tạo bằng 1001 Door',
      plan: ['Giảm 100%', ''],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'Pick a door style, click the wall, and it cuts the opening and builds frame, leaf and handle.',
      alt: 'Modern and classic doors made with 1001 Door',
      plan: ['100% off', ''],
      buy: 'Free download',
    },
    id: 'door',
    detail: '/tai-plugin/door',
    download: '/tai-plugin/door#tai-cua',
  },
  {
    code: 'MLD',
    name: '1001 Moulding',
    img: '/images/plugin/moulding-the.webp',
    free: true,
    was: 79000,
    vi: {
      text: 'Thư viện 38 mẫu phào chỉ. Bấm vào cạnh là phào chạy dọc, tự cắt góc; hoặc vẽ thủ công theo đường bất kỳ.',
      alt: 'Cửa sổ 1001 Moulding và phào chân tường, phào trần dựng trong SketchUp',
      plan: ['Giảm 100%', ''],
      buy: 'Tải miễn phí',
    },
    en: {
      text: 'A library of 38 moulding profiles. Click an edge and it runs along it with mitred corners, or draw it by hand along any path.',
      alt: '1001 Moulding window with skirting and cornice built in SketchUp',
      plan: ['100% off', ''],
      buy: 'Free download',
    },
    id: 'moulding',
    detail: '/tai-plugin/moulding',
    download: '/tai-plugin/moulding#tai-phao',
  },
];
