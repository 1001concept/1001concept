// Nối bot Telegram với hệ thống key: đọc mã bot trong .env.local, tìm cuộc trò chuyện của bạn, ghi lại rồi gửi tin thử.
// Trước khi chạy: tạo bot ở @BotFather, dán mã vào dòng TELEGRAM_BOT_TOKEN trong .env.local, rồi nhắn một câu bất kỳ cho bot.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../.env.local', import.meta.url);
const read = (text, key) => text.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') || '';
const stop = (t) => { console.log(t); process.exit(1); };

let text = readFileSync(FILE, 'utf8');
const token = read(text, 'TELEGRAM_BOT_TOKEN');
if (!/^\d+:[\w-]{30,}$/.test(token)) stop('Chưa có mã bot hợp lệ ở dòng TELEGRAM_BOT_TOKEN trong .env.local.');
const api = async (method, body) => {
  const r = await fetch(`${process.env.TELEGRAM_API || 'https://api.telegram.org'}/bot${token}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(15e3),
  }).catch(() => stop('Không kết nối được Telegram. Kiểm tra mạng.'));
  const j = await r.json();
  if (!j.ok) stop(r.status === 401 ? 'Mã bot không đúng. Chép lại từ @BotFather.' : `Telegram báo lỗi: ${j.description}`);
  return j.result;
};

const bot = await api('getMe');
const chats = new Map((await api('getUpdates')).map((u) => u.message?.chat).filter((c) => c?.type === 'private').map((c) => [c.id, c]));
if (!chats.size) stop(`Mở https://t.me/${bot.username}, bấm Start và nhắn một câu, rồi chạy lại.`);
// nhiều người đã nhắn cho bot: phải chỉ rõ, không tự đoán người nhận
const want = process.argv[2];
if (chats.size > 1 && !chats.has(+want)) stop(['Có nhiều người đã nhắn cho bot. Chạy lại kèm số của bạn:', ...[...chats.values()].map((c) => `  ${c.id}  ${[c.first_name, c.last_name].filter(Boolean).join(' ')}`)].join('\n'));
const chat = chats.get(+want) || [...chats.values()][0];

await api('sendMessage', { chat_id: chat.id, text: 'Đã nối với hệ thống key 1001 AI Render. Từ giờ bạn nhận tin ở đây khi có người tải hoặc xin key.' });
const line = `TELEGRAM_CHAT_ID=${chat.id}`;
text = /^TELEGRAM_CHAT_ID=.*$/m.test(text) ? text.replace(/^TELEGRAM_CHAT_ID=.*$/m, line) : `${text.trimEnd()}\n${line}\n`;
writeFileSync(FILE, text);
console.log(`Xong. Tin báo sẽ gửi tới ${[chat.first_name, chat.last_name].filter(Boolean).join(' ')} qua bot @${bot.username}.`);
