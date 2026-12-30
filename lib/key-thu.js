// Thư gửi key và link tải cho khách đã trả tiền, song ngữ Việt và Anh. Chủ bấm nút trong app Duyệt key, thư soạn sẵn mở ra trong Gmail hoặc app email của chủ rồi chủ tự gửi.
// Bộ cài để ở link, không đính kèm: Gmail chặn file nén có mã bên trong. Giữ thư ngắn: cả thư nằm trong địa chỉ mở app email, dài quá sẽ bị cắt.
import { site } from '@/content/site';
import { PLUGINS, FREE } from './key-server';

export function letter(o, code, token) {
  if (o.plugin === 'pro') return letterPro(o, code, token);
  const name = FREE[o.plugin] || PLUGINS[o.plugin] || o.plugin;
  const lang = o.lang || (o.via === 'paypal' ? 'en' : 'vi'); // ngôn ngữ trang mở từ link
  return {
    to: o.email,
    subject: `Key kích hoạt / Activation key: ${name}`,
    text: [
      `Chào / Hi ${o.name},`,
      `1001Concept đã nhận thanh toán cho ${name}. Cảm ơn bạn.\nWe have received your payment for ${name}. Thank you.`,
      `Key kích hoạt / Activation key: ${code}`,
      `Tải bộ cài / Download:\n${site.url}/tai-plugin/${o.plugin}?lang=${lang}#don-${token}`,
      'Cách cài:\n1. Mở link trên máy có SketchUp, bấm Tải plugin. Mỗi đơn tải một lần, dùng trên một máy.\n2. Trong SketchUp: Extensions > Extension Manager > Install Extension, chọn file .rbz.\n3. Mở plugin, nhập key một lần.',
      'How to install:\n1. Open the link on the computer with SketchUp and press Download plugin. One download, one computer per order.\n2. In SketchUp: Extensions > Extension Manager > Install Extension, pick the .rbz file.\n3. Open the plugin and enter the key once.',
      `Hỗ trợ / Support: Zalo, WhatsApp ${site.phone} (Hieu)`,
      '1001Concept',
    ].join('\n\n'),
  };
}

// Pro mua trên web: khách nhập mã đơn trong plugin
function letterPro(o, code, token) {
  const lang = o.lang || 'vi';
  return {
    to: o.email,
    subject: 'Mã kích hoạt / Activation code: 1001 AI Render Pro',
    text: [
      `Chào / Hi ${o.name},`,
      '1001Studio đã nhận thanh toán cho 1001 AI Render Pro. Cảm ơn bạn.\nWe have received your payment for 1001 AI Render Pro. Thank you.',
      `Mã kích hoạt / Activation code: ${code}`,
      'Cách dùng:\n1. Mở 1001 AI Render trong SketchUp, bấm Nâng cấp ở góc trên.\n2. Bấm "Tôi đã có key", nhập mã trên rồi bấm Kích hoạt. Số ngày tính từ lúc nhập mã.',
      'How to use it:\n1. Open 1001 AI Render in SketchUp and press Upgrade at the top.\n2. Press "I have a key", enter the code and activate. Your days start when you enter it.',
      `Chưa cài plugin / Not installed yet:\n${site.url}/tai-plugin?lang=${lang}#don-${token}`,
      `Hỗ trợ / Support: Zalo, WhatsApp ${site.phone} (Hieu)`,
      '1001Studio',
    ].join('\n\n'),
  };
}
