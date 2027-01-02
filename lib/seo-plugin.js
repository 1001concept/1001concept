// Tiêu đề và mô tả hiện trên Google cho trang bán plugin. Không ghi giá ở đây vì giá đổi theo sự kiện.
export const SEO = {
  '': {
    vi: ['Plugin SketchUp cho nội thất: render AI, trần, đèn, gạch, cửa', '1001 AI Render biến góc nhìn SketchUp thành ảnh phối cảnh, bản Classic miễn phí 30 ảnh mỗi ngày. Cùng các plugin lát gạch, dựng trần, đặt đèn, cửa, phào chỉ, mở file CAD.'],
    en: ['SketchUp plugins for interior design: AI render, ceilings, lights', '1001 AI Render turns your SketchUp view into a photorealistic image. Classic is free, 30 images a day. Plus plugins for tiles, ceilings, lights, doors, mouldings and CAD import.'],
  },
  uvmap: {
    vi: ['1001 UV Map: plugin map vật liệu mặt cong cho SketchUp', 'Bấm thẳng vào vật, vân tự ôm theo hình: chăn rủ, đầu giường cong, gối, cột tròn, quả cầu. Mua một lần, cập nhật miễn phí.'],
    en: ['1001 UV Map: wrap textures on curved surfaces in SketchUp', 'Click an object and the texture follows its shape: draped blankets, curved headboards, pillows, columns and spheres. One-time purchase, free updates.'],
  },
  smax: {
    vi: ['1001 SMAX2SU: mở file .max trong SketchUp, không cần 3ds Max', 'Kéo thẳng file .max hoặc .zip vào SketchUp. Giữ màu và ảnh vật liệu V-Ray, Corona, tự giảm lưới model nặng, chọn từng món rồi nhấp chỗ đặt.'],
    en: ['1001 SMAX2SU: open .max files in SketchUp without 3ds Max', 'Drop a .max or .zip file straight into SketchUp. Keeps V-Ray and Corona colors and textures, lightens heavy meshes, and lets you pick items and place them.'],
  },
  tile: {
    vi: ['1001 SmartTile: plugin lát gạch, sàn gỗ cho SketchUp', 'Bấm vào sàn hoặc tường là lát kín, tự cắt viên ở mép, quanh cột và cửa sổ, rồi cho biết cần mua bao nhiêu viên.'],
    en: ['1001 SmartTile: tile and wood floor plugin for SketchUp', 'Click a floor or wall to tile it. Pieces are cut at edges, columns and windows, and you get the number of tiles to buy.'],
  },
  ceiling: {
    vi: ['1001 SmartCeiling: plugin dựng trần giật cấp cho SketchUp', 'Dựng trần giật cấp, trần nổi và trần cong kèm khe hắt sáng, vừa khít căn phòng bạn bấm vào. Mua một lần, cập nhật miễn phí.'],
    en: ['1001 SmartCeiling: tray and cove ceiling plugin for SketchUp', 'Build tray, floating and curved ceilings with light coves, fitted to the room you click. One-time purchase, free updates.'],
  },
  led: {
    vi: ['1001SMARTLED: plugin đặt đèn LED cho SketchUp', 'Đặt đèn âm trần, đèn ống nổi, panel và đèn LED hắt vào đúng mặt bạn bấm. Thấy trước vị trí, mẫu đèn và nhiệt màu.'],
    en: ['1001SMARTLED: LED lighting plugin for SketchUp', 'Place downlights, surface lights, panels and LED strips on the face you click, with a preview of position, model and colour temperature.'],
  },
  cad: {
    vi: ['1001CAD2SU: mở file DWG, DXF trong SketchUp', 'Mở thẳng file DWG, DXF trong SketchUp mà không cần AutoCAD. Xem trước mặt bằng, xóa nét thừa, làm sạch rồi đưa vào thành một nhóm gọn.'],
    en: ['1001CAD2SU: open DWG and DXF files in SketchUp', 'Open DWG and DXF files in SketchUp without AutoCAD. Preview the plan, delete extra lines, clean it up and import it as one tidy group.'],
  },
  door: {
    vi: ['1001 Door: plugin tạo cửa đi cho SketchUp', 'Khoét lỗ trên tường, dựng khung, cánh cửa và tay nắm đúng kích thước. Cửa một cánh, hai cánh, nhôm kính và cửa vòm.'],
    en: ['1001 Door: door plugin for SketchUp', 'Cuts the opening in the wall and builds frame, leaf and handle to size. Single, double, aluminium-and-glass and arched doors.'],
  },
  moulding: {
    vi: ['1001 Moulding: plugin phào chỉ, chân tường cho SketchUp', 'Thư viện 38 mẫu phào chỉ, chân tường, khung ốp. Bấm vào cạnh là phào chạy dọc cạnh đó và tự cắt góc, có bóc khối lượng.'],
    en: ['1001 Moulding: moulding and skirting plugin for SketchUp', 'A library of 38 mouldings, skirtings and wall frames. Click an edge and the profile follows it with mitred corners, quantities included.'],
  },
};

export const pluginLinks = (id = '') => {
  const vi = `/tai-plugin${id && `/${id}`}`;
  return { vi, en: `${vi}?lang=en` };
};

export function pluginMeta(lang, id = '') {
  const [title, description] = SEO[id][lang];
  const links = pluginLinks(id);
  return {
    title,
    description,
    alternates: { canonical: links[lang], languages: { ...links, 'x-default': links.vi } },
    openGraph: { title, description, url: links[lang], siteName: '1001Studio' },
  };
}
