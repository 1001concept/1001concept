import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { Compare, Download, Tool } from './TaiPlugin';
import { PLUGINS } from './plugins';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

export default async function Page() {
  if (!downloadReady()) notFound();
  const files = await newest();
  const zalo = `https://zalo.me/${site.zalo}`;
  const phone = site.phone.replace('+84 ', '0');
  const info = (f) => (f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null);
  const out = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <main className={s.page}>
      <section className={s.store}>
        <a href="/vi" className={s.logo}>
          <Logo id="logo-tai" />
        </a>
        <div className={s.storeHead}>
          <h1>Plugin SketchUp</h1>
          <p>Công cụ 1001Concept làm cho chính đội thiết kế của mình. Mỗi key dùng cho một máy.</p>
        </div>
        <ul className={s.grid}>
          {PLUGINS.map((x) => (
            <li key={x.code}>
              <article className={s.card}>
                <div className={s.shot}>
                  <img src={x.img} alt={x.alt} width="960" height="600" />
                  <span>{x.code}</span>
                </div>
                <div className={s.body}>
                  <h2>{x.name}</h2>
                  <p>{x.text}</p>
                  <p className={s.plan}>
                    <span>{x.plan[0]}</span>
                    <b>{x.plan[1]}</b>
                  </p>
                  <div className={s.pair2}>
                    <a className={s.cta} href={zalo} {...out}>{x.buy}</a>
                    {x.group && site.zaloGroup && <a className={s.ghost} href={site.zaloGroup} {...out}>Nhóm Zalo</a>}
                  </div>
                  {x.trial && <a className={s.trial} href={zalo} {...out}>{x.trial}</a>}
                  <div className={s.links}>
                    <a href={x.detail}>Xem chi tiết</a>
                    {x.download && <a href={x.download}>Tải plugin</a>}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.hero} id="tai">
        <div className={s.intro}>
          <div>
            <h2>Dựng trong SketchUp, render ngay tại chỗ</h2>
            <p className={s.lead}>
              1001 AI Render biến góc nhìn đang mở thành ảnh phối cảnh 2K hoặc 4K, bám theo bố cục và đồ đạc bạn đã dựng.
            </p>
            <Download zip={info(files.zip)} rbz={info(files.rbz)} />
          </div>
          <p className={s.small}>
            Mỗi key dùng cho một máy. Muốn dùng thử hoặc mua bản quyền, <a href="#lien-he">liên hệ 1001Concept</a>.
          </p>
        </div>
        <Compare />
      </section>

      <Tool />

      <section className={s.setup} id="cai-dat">
        <div>
          <h2>Cài lần đầu</h2>
          <p>Làm đúng thứ tự, phần lớn thời gian là chờ máy tự cài.</p>
          <h3>Máy cần có</h3>
          <ul>
            <li>Windows 10 hoặc 11</li>
            <li>SketchUp và Google Chrome</li>
            <li>Ổ C còn trống khoảng 2 GB</li>
            <li>Một tài khoản Google riêng của bạn</li>
          </ul>
        </div>
        <ol>
          <li>
            <b>Giải nén cả file vừa tải</b>
            <span>Mở SketchUp một lần rồi đóng hẳn.</span>
          </li>
          <li>
            <b>Bấm đúp 1_CAI_DAT.bat</b>
            <span>Chờ dòng DA CAI XONG. Nếu Windows cảnh báo, chọn More info rồi Run anyway.</span>
          </li>
          <li>
            <b>Bấm đúp 2_DANG_NHAP.bat</b>
            <span>Đăng nhập Google của bạn trong cửa sổ Chrome vừa mở.</span>
          </li>
          <li>
            <b>Mở plugin trong SketchUp</b>
            <span>Vào menu Extensions, chọn 1001 AI Render.</span>
          </li>
          <li>
            <b>Xin key</b>
            <span>Gõ đúng tên và số điện thoại đã khai khi tải. Được duyệt là plugin tự mở.</span>
          </li>
        </ol>
      </section>

      <section className={s.update}>
        <h2>Đã cài rồi, chỉ cần bản mới</h2>
        <p>
          Tải bản cập nhật, mở Extension Manager trong SketchUp, bấm Install Extension rồi chọn file vừa tải. Mở lại SketchUp là xong, key
          và cài đặt vẫn giữ nguyên.
        </p>
      </section>

      <section className={s.contact} id="lien-he">
        <div>
          <h2>Dùng thử hoặc mua bản quyền</h2>
          <p>Bản quyền tính theo máy: mỗi key dùng cho một máy tính. Nhắn Zalo hoặc gọi, 1001Concept trả lời trong giờ làm việc.</p>
        </div>
        <dl className={s.reach}>
          <div>
            <dt>Zalo</dt>
            <dd><a href={zalo} {...out}>{phone}</a></dd>
          </div>
          {site.zaloGroup && (
            <div>
              <dt>Nhóm Zalo</dt>
              <dd><a href={site.zaloGroup} {...out}>Vào nhóm người dùng plugin</a></dd>
            </div>
          )}
          <div>
            <dt>Điện thoại</dt>
            <dd><a href={`tel:${site.phoneHref}`}>{phone}</a></dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
