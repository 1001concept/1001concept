// Thư gửi key và link tải cho khách đã trả tiền. Chủ bấm nút trong app Duyệt key, thư soạn sẵn mở ra trong app email của chủ rồi chủ tự gửi.
// Bộ cài để ở link, không đính kèm: Gmail chặn file nén có mã bên trong.
import { site } from '@/content/site';
import { PLUGINS, FREE } from './key-server';

export function letter(o, code, token) {
  const name = FREE[o.plugin] || PLUGINS[o.plugin] || o.plugin;
  const lang = o.lang || (o.via === 'paypal' ? 'en' : 'vi');
  const link = `${site.url}/tai-plugin/${o.plugin}?lang=${lang}#don-${token}`;
  const reach = `Zalo / WhatsApp: ${site.phone} (Hieu)`;
  if (lang === 'en') return {
    to: o.email,
    subject: `Your ${name} activation key`,
    text: [`Hi ${o.name},`, `Thank you. We have received your payment for ${name}.`, `Activation key: ${code}`, `Download the plugin:\n${link}`,
      `How to install:\n1. Open the link on the computer that has SketchUp and press Download plugin. Each order is one download for one computer.\n2. In SketchUp, go to Extensions > Extension Manager > Install Extension and pick the .rbz file.\n3. Open the plugin and enter the activation key once.`,
      `Need help? Reply to this email or message us.\n${reach}`, '1001Concept'].join('\n\n'),
  };
  return {
    to: o.email,
    subject: `Key kích hoạt ${name}`,
    text: [`Chào ${o.name},`, `1001Concept đã nhận được thanh toán của bạn cho ${name}. Cảm ơn bạn.`, `Key kích hoạt: ${code}`, `Tải bộ cài:\n${link}`,
      `Cách cài:\n1. Mở link trên máy có SketchUp rồi bấm Tải plugin. Mỗi đơn tải một lần, dùng trên một máy.\n2. Trong SketchUp, vào Extensions > Extension Manager > Install Extension, chọn file .rbz vừa tải.\n3. Mở plugin, nhập key kích hoạt một lần.`,
      `Cần hỗ trợ, bạn trả lời email này hoặc nhắn cho mình.\n${reach}`, '1001Concept'].join('\n\n'),
  };
}
