// Trang quản lý gọi vào đây. Mọi việc trừ đăng nhập đều cần phiên đã đăng nhập.
import { FREE, PLUGINS, TERMS, allow, change, cleanEmail, cleanMachine, cleanName, cleanPhone, expired, ipOf, json, passwordOk, plusDays, readAll, ready, sessionCookie, signedIn, today } from '@/lib/key-server';

import { BANKS, PAID, PP_FEE, PRO, firstNow, usdOf, cleanBank, cleanCode, cleanPaypal, endHold, grantPro, mailLink, secondOf, takeBackPro } from '@/lib/don-hang';
import { letter } from '@/lib/key-thu';
import { boardAdmin, closed, kick, kickAll, rank } from '@/lib/bxh';
import { give, onTrial, spend } from '@/lib/qua';
import { cleanId, listAsks, reply } from '@/lib/cau-hoi';
import { cleanId as cleanIdeaId, dropImages, listIdeas } from '@/lib/gop-y';
import { newest } from '@/lib/key-download';
import { cleanLead, funnel, leads, mark, week } from '@/lib/phieu';
import { BAN } from '@/app/quan-ly-key/ban';
import { cleanSub, publicKey, push, subscribe, unsubscribe } from '@/lib/key-push';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const list = (all) =>
  Object.entries(all).map(([machine, m]) => ({ machine, ...m, expired: m.status === 'ok' && expired(m), thu: onTrial(m) }));

const people = (all) => Object.entries(all).map(([phone, p]) => ({ phone, ...p }));

// không gửi mã băm của mã riêng ra ngoài
const orders = (all) => Object.entries(all).map(([code, { hash, links, ...o }]) => ({ code, ...o }));

const asks = async () => listAsks(await readAll('cau-hoi'), await readAll(), (await newest().catch(() => ({}))).zip?.version);

const sale = async () => {
  const [may, nguoi, don, cham] = [await readAll(), await readAll('nguoi'), await readAll('don'), await readAll('cham')];
  return { leads: leads(may, nguoi, don, cham), pheu: { ...funnel(may, nguoi, don), tuan: week(may, nguoi, don, await readAll('xem')) } };
};

const ACTIONS = {
  approve(m, { days }) {
    m.status = 'ok';
    m.until = days ? plusDays(today(), days) : '';
    m.approved = new Date().toISOString();
  },
  stop(m) {
    m.status = 'stopped';
    m.stopped = new Date().toISOString();
  },
  rename(m, { name }) {
    m.name = name;
  },
};

export async function POST(req) {
  if (!ready()) return json(503, { error: 'unavailable' });
  // Chỉ nhận JSON: trang lạ không gửi được kèm phiên của người quản lý
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json(415, { error: 'bad_request' });
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return json(400, { error: 'bad_request' });

  if (b.action === 'login') {
    if (!allow(`login|${ipOf(req)}`, 8, 6e5) || !allow('login', 60, 6e5)) return json(429, { error: 'limit' });
    if (!passwordOk(b.password)) return json(401, { error: 'password' });
    return json(200, { ok: true }, { 'Set-Cookie': sessionCookie(req) });
  }
  if (!signedIn(req)) return json(401, { error: 'login' });
  if (b.action === 'logout') return json(200, { ok: true }, { 'Set-Cookie': sessionCookie(req, true) });
  if (b.action === 'backup') return json(200, { at: new Date().toISOString(), may: await readAll(), nguoi: await readAll('nguoi'), don: await readAll('don'), nganHang: await readAll('ngan-hang'), cauHoi: await readAll('cau-hoi'), bxh: await readAll('bxh'), uuDai: await readAll('uu-dai'), gopY: await readAll('gop-y'), cham: await readAll('cham'), xem: await readAll('xem') });
  if (b.action === 'list') { const bank = await readAll('ngan-hang'); return json(200, { ban: BAN, list: list(await readAll()), people: people(await readAll('nguoi')), orders: orders(await readAll('don')), bank, banks: BANKS, ppFee: PP_FEE, prices: Object.keys({ ...PAID, ...PRO }).map((id) => [id, FREE[id] || PLUGINS[id] || id, usdOf(bank.paypal, id)]), asks: await asks(), ideas: listIdeas(await readAll('gop-y')), ...(await sale()) }); }

  // Bảng xếp hạng Xây tháp: xem tháng này và tháng trước, loại máy có điểm không thật
  if (b.action === 'bxh' || b.action === 'bxh-loai') {
    const machine = cleanMachine(b.machine);
    if (b.action === 'bxh-loai' && (!machine || !/^\d{4}-\d\d$/.test(String(b.thang ?? '')))) return json(400, { error: 'bad_request' });
    if (b.action === 'bxh-loai') await change((all) => kick(all, b.thang, machine), 'bxh');
    return json(200, { bxh: boardAdmin(await readAll('bxh'), await readAll()) });
  }

  // Gian lận theo nội quy trò chơi: xóa điểm mọi tháng, hủy voucher, thu hồi key. Máy Classic chưa có trong danh sách cũng ghi lại để không nhận quà được nữa.
  if (b.action === 'bxh-gian-lan') {
    const machine = cleanMachine(b.machine);
    if (!machine || machine.includes(':')) return json(400, { error: 'bad_request' });
    const ten = Object.values((await readAll('bxh')).thang || {}).map((l) => l[machine]?.ten).filter(Boolean).pop();
    const now = new Date().toISOString();
    await change((all) => {
      const m = (all[machine] ??= { name: ten || `Người chơi ${machine}`, phone: '', asked: now });
      Object.assign(m, { status: 'stopped', stopped: now, gianLan: now });
      delete m.voucher;
    });
    await change((all) => kickAll(all, machine), 'bxh');
    const may = await readAll();
    return json(200, { name: may[machine].name, bxh: boardAdmin(await readAll('bxh'), may), list: list(may) });
  }

  // Trao quà: top 3 của tháng đã chốt, hoặc mốc 1001 tầng khi khách nhắn Zalo
  // hoặc quà sự kiện Khung đầu tiên của năm 2027 (top: 3 khung đẹp nhất)
  if (['bxh-qua', 'qua-thap', 'qua-khung'].includes(b.action)) {
    const machine = cleanMachine(b.machine);
    if (!machine || machine.includes(':')) return json(400, { error: 'bad_request' });
    let muc = 'thap', id = 'thap', ten = `Người chơi ${machine}`;
    if (b.action === 'qua-khung') { muc = b.top ? 'khungTop' : 'khung'; id = b.top ? 'khung2027-top' : 'khung2027'; }
    if (b.action === 'bxh-qua') {
      const m = String(b.thang ?? '');
      const list = /^\d{4}-\d\d$/.test(m) && closed(m) ? rank(await readAll('bxh'), m).slice(0, 3) : [];
      const i = list.findIndex((p) => p.machine === machine);
      if (i < 0) return json(400, { error: 'bad_request' });
      muc = i + 1; id = `bxh-${m}`; ten = list[i].ten;
    }
    const qua = await change((all) => give(all, machine, muc, id, ten));
    if (!qua) return json(409, { error: 'given' });
    if (b.action === 'bxh-qua') await change((all) => { const p = all.thang?.[b.thang]?.[machine]; if (p) p.qua = qua; }, 'bxh');
    const may = await readAll();
    return json(200, { qua, name: may[machine].name, bxh: boardAdmin(await readAll('bxh'), may), list: list(may) });
  }

  // Câu khách hỏi: trả lời, đánh dấu đã xử lý, mở lại, xóa
  if (['ask-reply', 'ask-done', 'ask-open', 'ask-drop'].includes(b.action)) {
    const id = cleanId(b.id);
    const ok = id && (await change((all) => {
      if (!Object.hasOwn(all, id)) return false;
      if (b.action === 'ask-reply') return reply(all, id, b);
      if (b.action === 'ask-done') all[id].done = new Date().toISOString();
      if (b.action === 'ask-open') { delete all[id].done; delete all[id].answer; delete all[id].all; }
      if (b.action === 'ask-drop') delete all[id];
      return true;
    }, 'cau-hoi'));
    return ok ? json(200, { asks: await asks() }) : json(400, { error: 'bad_request' });
  }

  // Nhắn khách: đánh dấu đã nhắn, bỏ dấu, đừng gợi ý người này nữa
  if (['lead-done', 'lead-undo', 'lead-stop'].includes(b.action)) {
    const id = cleanLead(b.id);
    if (!id) return json(400, { error: 'bad_request' });
    await change((all) => mark(all, id, b.action.slice(5), cleanName(b.name)), 'cham');
    return json(200, await sale());
  }

  // Góp ý từ trang /gop-y: đánh dấu đã xử lý, mở lại, xóa kèm ảnh
  if (['idea-done', 'idea-open', 'idea-drop'].includes(b.action)) {
    const id = cleanIdeaId(b.id);
    let gone = 0;
    const ok = id && (await change((all) => {
      if (!Object.hasOwn(all, id)) return false;
      if (b.action === 'idea-done') all[id].done = new Date().toISOString();
      if (b.action === 'idea-open') delete all[id].done;
      if (b.action === 'idea-drop') { gone = all[id].images || 0; delete all[id]; }
      return true;
    }, 'gop-y'));
    if (gone) await dropImages(id, gone);
    return ok ? json(200, { ideas: listIdeas(await readAll('gop-y')) }) : json(400, { error: 'bad_request' });
  }

  // Đơn mua: xác nhận đã nhận tiền, bỏ xác nhận, xóa đơn chưa trả, cho tải lại, cho đổi máy
  if (['paid', 'unpaid', 'drop', 'again', 'move'].includes(b.action)) {
    const code = String(b.code ?? '');
    let dropped = null; // đơn Pro bị xóa vì không thấy tiền
    let pro = null; // đơn Pro vừa đổi trạng thái: cộng hoặc trừ ngày cho máy, bấm hai lần cũng chỉ tính một
    const all = await change((x) => {
      const o = Object.hasOwn(x, code) ? x[code] : null;
      if (o?.plugin === 'pro' && ['again', 'move'].includes(b.action)) {
        // gói 2 máy: gỡ máy thứ hai, mã đơn nhập lại được ở máy khác
        if (b.action === 'move' && o.paid && o.second) { pro = { ...o }; delete o.second; delete o.secondDays; }
        return x;
      }
      if (o?.plugin === 'pro' && (b.action === 'paid' ? !o.paid : b.action === 'unpaid' && o.paid)) pro = { ...o };
      if (o && b.action === 'paid') o.paid ??= new Date().toISOString();
      if (o && b.action === 'unpaid') delete o.paid;
      if (o && b.action === 'again') delete o.down;
      if (o && b.action === 'move') { delete o.machine; delete o.active; delete o.down; }
      if (o && b.action === 'drop' && !o.paid) { if (o.plugin === 'pro') dropped = { ...o }; delete x[code]; }
      return x;
    }, 'don');
    if (dropped) await change((x) => endHold(x, dropped, code));
    if (pro) await change((x) => {
      const second = secondOf(pro);
      if (b.action !== 'move') spend(x, pro, code, b.action === 'paid');
      if (b.action !== 'move' && pro.machine) (b.action === 'paid' ? grantPro : takeBackPro)(x, pro); // đơn web chưa nhập mã thì chưa có máy
      if (second && b.action === 'paid' && x[second.machine]?.status !== 'stopped') grantPro(x, second);
      if (second && b.action !== 'paid') takeBackPro(x, second);
    });
    return json(200, { orders: orders(all), ...((pro || dropped) && { list: list(await readAll()) }) });
  }
  // Soạn thư gửi key và link tải cho đơn đã trả tiền
  if (b.action === 'mail') {
    const code = String(b.code ?? '');
    const r = await change((x) => {
      const o = Object.hasOwn(x, code) ? x[code] : null;
      return o?.paid && o.email && (o.plugin !== 'pro' || o.web) ? { thu: letter(o, code, mailLink(o, code)), all: x } : null;
    }, 'don');
    return r ? json(200, { thu: r.thu, orders: orders(r.all) }) : json(400, { error: 'bad_request' });
  }
  // Gmail chủ dùng để gửi key: chỉ lưu trên máy chủ, không để trong mã nguồn
  if (b.action === 'mail-from') {
    const from = cleanEmail(b.email);
    if (!from) return json(400, { error: 'email' });
    return json(200, { bank: await change((x) => { x.mailFrom = from; return { ...x }; }, 'ngan-hang') });
  }
  if (b.action === 'bank') {
    const bank = cleanBank(b);
    if (!bank) return json(400, { error: 'bank' });
    return json(200, { bank: await change((x) => ({ ...Object.assign(x, bank) }), 'ngan-hang') });
  }

  // PayPal: để trống ô link là tắt
  if (b.action === 'paypal') {
    const off = !String(b.link ?? '').trim();
    const paypal = off ? null : cleanPaypal(b);
    if (!off && !paypal) return json(400, { error: 'paypal' });
    const bank = await change((x) => { if (paypal) x.paypal = paypal; else delete x.paypal; return { ...x }; }, 'ngan-hang');
    return json(200, { bank });
  }

  // Mã ưu đãi của nhóm: xem, đặt mã mới, tắt. Đơn đã tạo bằng mã cũ vẫn giữ giá.
  if (['uu-dai', 'uu-dai-dat', 'uu-dai-tat'].includes(b.action)) {
    if (b.action === 'uu-dai-dat') {
      const ma = cleanCode(b.ma);
      if (!ma) return json(400, { error: 'code' });
      await change((x) => { if (x.ma !== ma) Object.assign(x, { ma, at: new Date().toISOString() }); }, 'uu-dai');
    }
    if (b.action === 'uu-dai-tat') await change((x) => { delete x.ma; delete x.at; }, 'uu-dai');
    const { ma } = await readAll('uu-dai');
    const used = ma ? Object.values(await readAll('don')).filter((o) => o.uuDai === ma) : [];
    return json(200, { ma: ma || '', gia: firstNow(), goc: PRO.thang.price, mua: used.filter((o) => o.paid).length, cho: used.filter((o) => !o.paid).length });
  }

  if (b.action === 'push-key') return json(200, { key: await publicKey() });
  if (b.action === 'push-on') {
    const sub = cleanSub(b.sub);
    if (!sub) return json(400, { error: 'bad_request' });
    await subscribe(sub);
    if (b.quiet) return json(200, { sent: 0 });
    return json(200, { sent: await push('Đã bật thông báo', 'Khi có người tải plugin hoặc xin key, máy này sẽ báo.', sub.endpoint) });
  }
  if (b.action === 'push-off') {
    await unsubscribe(String(b.endpoint ?? ''));
    return json(200, { ok: true });
  }

  if (b.action === 'forget') {
    const phone = cleanPhone(b.phone);
    if (!phone) return json(400, { error: 'bad_request' });
    return json(200, { people: people(await change((all) => { delete all[phone]; return all; }, 'nguoi')) });
  }

  // Thêm máy bằng tay: dành cho máy chưa gửi được yêu cầu (mạng chặn). Ghi như máy đã được duyệt.
  if (b.action === 'add') {
    const plain = cleanMachine(b.machine);
    if (b.plugin && (Object.hasOwn(FREE, String(b.plugin)) || !Object.hasOwn(PLUGINS, String(b.plugin)))) return json(400, { error: 'bad_request' }); // plugin miễn phí không cấp key
    const kind = b.plugin && Object.hasOwn(PLUGINS, String(b.plugin)) ? `${b.plugin}:` : '';
    const name = cleanName(b.name);
    const phone = b.phone ? cleanPhone(b.phone) : '';
    if (!plain || plain.includes(':') || !name || !TERMS.includes(b.days)) return json(400, { error: 'bad_request' });
    if (phone === null) return json(400, { error: 'no_phone' });
    const key = kind + plain;
    return json(200, {
      list: list(await change((all) => {
        const now = new Date().toISOString();
        all[key] = { ...all[key], name, phone, status: 'ok', until: b.days ? plusDays(today(), b.days) : '', approved: now, asked: all[key]?.asked ?? now, manual: true };
        return all;
      })),
    });
  }

  const act = Object.hasOwn(ACTIONS, b.action) ? ACTIONS[b.action] : null;
  const machines = Array.isArray(b.machines) ? b.machines.slice(0, 500).map(cleanMachine).filter(Boolean) : [];
  if (!act || !machines.length) return json(400, { error: 'bad_request' });
  if (b.action === 'approve' && !TERMS.includes(b.days)) return json(400, { error: 'bad_request' });
  const name = cleanName(b.name);
  if (b.action === 'rename' && (!name || machines.length !== 1)) return json(400, { error: 'bad_request' });

  return json(200, {
    list: list(await change((all) => {
      for (const k of machines) if (all[k]) act(all[k], { days: b.days, name });
      return all;
    })),
  });
}
