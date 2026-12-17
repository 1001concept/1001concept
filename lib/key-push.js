// Thông báo đẩy tới app quản lý (Web Push, RFC 8291 + VAPID), chỉ dùng thư viện có sẵn của Node.
// Khóa VAPID tự sinh lần đầu, nằm cùng dữ liệu; danh sách thiết bị ở thong-bao.json.
import { createCipheriv, createECDH, createHmac, createPrivateKey, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { change, dataDir, readAll } from './key-server';

const env = process.env;
const MAX_DEVICES = 20;
const b64 = (v) => Buffer.from(v).toString('base64url');
const hmac = (key, data) => createHmac('sha256', key).update(data).digest();

// Chỉ gửi tới máy chủ thông báo của các trình duyệt, không để ai bắt website gọi địa chỉ tùy ý
const HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|notify\.windows\.com|push\.services\.mozilla\.com)$/;
export function cleanSub(v) {
  let url;
  try { url = new URL(v?.endpoint); } catch { return null; }
  const trial = env.KEY_PUSH_TEST_ORIGIN && url.origin === env.KEY_PUSH_TEST_ORIGIN;
  if (!trial && !(url.protocol === 'https:' && HOSTS.test(url.hostname))) return null;
  const p256dh = String(v.keys?.p256dh ?? '');
  const auth = String(v.keys?.auth ?? '');
  if (url.href.length > 1000 || Buffer.from(p256dh, 'base64url').length !== 65 || Buffer.from(auth, 'base64url').length !== 16) return null;
  return { endpoint: url.href, keys: { p256dh, auth } };
}

async function vapid() {
  const file = path.join(dataDir(), 'vapid.json');
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const jwk = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' });
  const made = { jwk, publicKey: b64(Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')])) };
  await mkdir(dataDir(), { recursive: true });
  try {
    await writeFile(file, JSON.stringify(made), { flag: 'wx' });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return JSON.parse(await readFile(file, 'utf8'));
  }
  return made;
}

export const publicKey = async () => (await vapid()).publicKey;

export const subscribe = (sub) =>
  change((all) => {
    all[sub.endpoint] = { ...sub.keys, at: new Date().toISOString() };
    const old = Object.keys(all).sort((a, b) => all[b].at.localeCompare(all[a].at)).slice(MAX_DEVICES);
    for (const k of old) delete all[k];
  }, 'thong-bao');
export const unsubscribe = (endpoint) => change((all) => { delete all[endpoint]; }, 'thong-bao');

export function encrypt(text, p256dh, auth) {
  const client = Buffer.from(p256dh, 'base64url');
  const ecdh = createECDH('prime256v1');
  const server = ecdh.generateKeys();
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), client, server, Buffer.from([1])]);
  const ikm = hmac(hmac(Buffer.from(auth, 'base64url'), ecdh.computeSecret(client)), info);
  const salt = randomBytes(16);
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, 'Content-Encoding: aes128gcm\0\x01').subarray(0, 16);
  const nonce = hmac(prk, 'Content-Encoding: nonce\0\x01').subarray(0, 12);
  const cipher = createCipheriv('aes-128-gcm', cek, nonce);
  const data = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([server.length]), server, data]);
}

function token(endpoint, keys) {
  const head = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const body = b64(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: env.NEXT_PUBLIC_SITE_URL || 'https://1001concept.com',
  }));
  const sig = sign('sha256', Buffer.from(`${head}.${body}`), { key: createPrivateKey({ key: keys.jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' });
  return `${head}.${body}.${b64(sig)}`;
}

// Gửi tới mọi thiết bị đã bật. Trả về số thiết bị nhận được.
export async function push(title, body, only) {
  const all = await readAll('thong-bao');
  const devices = Object.entries(all).filter(([endpoint]) => !only || endpoint === only);
  if (!devices.length) return 0;
  const keys = await vapid();
  const message = JSON.stringify({ title, body: body.slice(0, 1000) });
  const sent = await Promise.all(devices.map(async ([endpoint, d]) => {
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `vapid t=${token(endpoint, keys)}, k=${keys.publicKey}`,
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          TTL: '86400',
          Urgency: 'high',
        },
        body: encrypt(message, d.p256dh, d.auth),
        redirect: 'error',
        signal: AbortSignal.timeout(10e3),
      });
      if (r.status === 404 || r.status === 410) await unsubscribe(endpoint); // thiết bị đã gỡ app
      else if (!r.ok) console.error('Thông báo đẩy bị từ chối, mã', r.status);
      return r.ok;
    } catch (e) {
      console.error('Không gửi được thông báo đẩy:', e.name);
      return false;
    }
  }));
  return sent.filter(Boolean).length;
}
