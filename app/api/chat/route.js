import Anthropic from '@anthropic-ai/sdk';
import { chatSystemPrompt } from '@/lib/chat-knowledge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// ── Giới hạn để tránh bị spam làm tốn chi phí ──
const MAX_TURNS = 16; // số tin nhắn gần nhất gửi lên (khách + chatbot)
const MAX_CHARS = 800; // độ dài tối đa một tin nhắn của khách
const PER_IP = { limit: 20, windowMs: 10 * 60 * 1000 }; // 20 tin / 10 phút / người
const PER_DAY = 400; // tổng số tin nhắn toàn website mỗi ngày

const hits = new Map(); // ip -> [thời điểm]
let day = { key: '', count: 0 };

function allow(ip) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (day.key !== today) day = { key: today, count: 0 };
  if (day.count >= PER_DAY) return false;

  const list = (hits.get(ip) || []).filter((t) => now - t < PER_IP.windowMs);
  if (list.length >= PER_IP.limit) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  day.count += 1;

  // dọn bộ nhớ thỉnh thoảng
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (!times.some((t) => now - t < PER_IP.windowMs)) hits.delete(key);
  }
  return true;
}

// Chỉ nhận chuỗi tin nhắn hợp lệ: xen kẽ user/assistant, bắt đầu và kết thúc bằng user.
function clean(input) {
  if (!Array.isArray(input)) return null;
  const msgs = input
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === 'user' ? MAX_CHARS : 4000) }))
    .filter((m) => m.content)
    .slice(-MAX_TURNS);
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  for (let i = 1; i < msgs.length; i++) if (msgs[i].role === msgs[i - 1].role) return null;
  return msgs;
}

function json(status, body) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

let client = null;

export async function POST(req) {
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: 'unavailable' });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'bad_request' });
  }
  const messages = clean(body?.messages);
  if (!messages) return json(400, { error: 'bad_request' });

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
  if (!allow(ip)) return json(429, { error: 'limit' });

  client ??= new Anthropic();

  let stream;
  try {
    stream = client.beta.messages.stream({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      cache_control: { type: 'ephemeral' },
      system: chatSystemPrompt(),
      messages,
    });
  } catch {
    return json(502, { error: 'upstream' });
  }

  const encoder = new TextEncoder();
  const out = new ReadableStream({
    async start(controller) {
      let wrote = false;
      try {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text));
            wrote = true;
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal' || !wrote) controller.enqueue(encoder.encode('\u0000refusal'));
      } catch (err) {
        if (!(err instanceof Anthropic.APIUserAbortError)) {
          console.error('[chat]', err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err?.name);
        }
        controller.enqueue(encoder.encode('\u0000error'));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(out, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  });
}
