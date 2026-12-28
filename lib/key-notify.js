// Báo cho người quản lý khi có người tải bộ cài hoặc xin key: thông báo đẩy của app quản lý, thêm Telegram nếu có cấu hình.
// Chỉ gửi tên và việc vừa làm, không gửi số điện thoại hay email. Riêng 'hoi' và 'gopy' kèm nội dung đã lọc (forNotice).
import { PAID } from './don-hang';
import { push } from './key-push';
import { FREE, PLUGINS } from './key-server';

const env = process.env;
const WAIT = 4e3; // gom các việc đến gần nhau vào một tin
const GAP = 20e3; // hai tin cách nhau ít nhất chừng này, phòng khi có người phá
const g = (globalThis.__bao1001 ??= { list: [], timer: null, last: 0 });

export function notify(kind, name) {
  g.list.push({ kind, name });
  g.timer ??= setTimeout(send, Math.max(WAIT, g.last + GAP - Date.now()));
}

export function compose(list, site) {
  const part = (kind, one, many) => {
    const names = list.filter((x) => x.kind === kind).map((x) => x.name);
    if (!names.length) return '';
    if (names.length === 1) return `${names[0]} ${one}`;
    const more = names.length - 15;
    return `${names.length} người ${many}:\n${names.slice(0, 15).map((n) => `- ${n}`).join('\n')}${more > 0 ? `\nvà ${more} người nữa` : ''}`;
  };
  const text = [
    part('ask', 'đang chờ duyệt key.', 'đang chờ duyệt key'),
    ...Object.entries(PLUGINS).filter(([id]) => !Object.hasOwn(FREE, id)).flatMap(([id, name]) => [
      part(`ask-${id}`, `đang chờ duyệt key ${name}.`, `đang chờ duyệt key ${name}`),
      part(id, `vừa tải bộ cài ${name}.`, `vừa tải bộ cài ${name}`),
    ]),
    ...Object.entries(FREE).map(([id, name]) => part(id, `vừa tải ${name}.`, `vừa tải ${name}`)),
    ...Object.keys(PAID).map((id) => part(`mua-${id}`, `báo đã chuyển khoản mua ${FREE[id]}. Xem tài khoản rồi bấm Đã nhận tiền.`, `báo đã chuyển khoản mua ${FREE[id]}`)),
    part('hoi', '\nTrợ lý chưa trả lời được câu này.', 'hỏi, trợ lý chưa trả lời được'),
    part('gopy', '\nGóp ý gửi từ trang web.', 'gửi góp ý'),
    part('mua-pro', 'báo đã trả tiền mua key Pro 1001 AI Render. Xem tài khoản nhận tiền rồi bấm Đã nhận tiền.', 'báo đã trả tiền mua key Pro'),
    part('thu', 'vừa dùng thử Pro 1001 AI Render.', 'vừa dùng thử Pro 1001 AI Render'),
    ...list.filter((x) => x.kind === 'bxh').map((x) => x.name), // top 3 tháng trước, soạn sẵn trong lib/bxh.js
    part('zip', 'vừa tải bộ cài 1001 AI Render.', 'vừa tải bộ cài'),
    part('rbz', 'vừa tải bản cập nhật.', 'vừa tải bản cập nhật'),
  ].filter(Boolean).join('\n\n');
  return site && list.some((x) => /^(ask|mua|hoi|gopy)/.test(x.kind)) ? `${text}\n\nXem tại: ${site}/quan-ly-key` : text;
}

async function send() {
  const list = g.list.splice(0);
  g.timer = null;
  g.last = Date.now();
  const site = env.NEXT_PUBLIC_SITE_URL || 'https://1001concept.com';
  const title = list.some((x) => x.kind.startsWith('mua')) ? 'Có người mua plugin' : list.some((x) => x.kind.startsWith('ask')) ? 'Có người chờ duyệt key' : list.some((x) => x.kind === 'hoi') ? 'Khách hỏi, trợ lý chưa trả lời được' : list.some((x) => x.kind === 'gopy') ? 'Có góp ý mới' : list.some((x) => x.kind === 'thu') ? 'Có người dùng thử Pro' : 'Có người tải plugin';
  await Promise.all([
    push(title, compose(list)).catch((e) => console.error('Không gửi được thông báo đẩy:', e.name)),
    telegram(compose(list, site)),
  ]);
}

async function telegram(text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  try {
    const r = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(10e3),
    });
    if (!r.ok) console.error('Telegram từ chối tin báo, mã', r.status);
  } catch (e) {
    console.error('Không gửi được tin báo Telegram:', e.name); // không in địa chỉ vì có mã bot
  }
}
