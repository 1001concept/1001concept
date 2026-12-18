import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import Logo from '@/components/Logo';
import { site } from '@/content/site';
import { Compare, Download, Tool } from './TaiPlugin';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

export default async function Page() {
  if (!downloadReady()) notFound();
  const files = await newest();
  const zalo = `https://zalo.me/${site.zalo}`;
  const info = (f) => (f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null);

  return (
    <main className={s.page}>
      <section className={s.hero} id="tai">
        <div className={s.intro}>
          <a href="/vi" className={s.logo}>
            <Logo id="logo-tai" />
          </a>
          <div>
            <h1>Dựng trong SketchUp, render ngay tại chỗ</h1>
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
          <dl className={s.reach}>
            <div>
              <dt>Zalo</dt>
              <dd><a href={zalo} target="_blank" rel="noopener noreferrer">{site.phone.replace('+84 ', '0')}</a></dd>
            </div>
            {site.zaloGroup && (
              <div>
                <dt>Nhóm Zalo</dt>
                <dd><a href={site.zaloGroup} target="_blank" rel="noopener noreferrer">Vào nhóm người dùng plugin</a></dd>
              </div>
            )}
            <div>
              <dt>Điện thoại</dt>
              <dd><a href={`tel:${site.phoneHref}`}>{site.phone.replace('+84 ', '0')}</a></dd>
            </div>
          </dl>
        </div>
        <article className={s.card}>
          <img src="/images/plugin/phong-khach-anh.webp" alt="Ảnh render phòng khách bằng 1001 AI Render" width="1600" height="1000" loading="lazy" />
          <div>
            <h3>1001 AI Render</h3>
            <p>Góc nhìn đang mở trong SketchUp thành ảnh phối cảnh 2K, 4K.</p>
            <p className={s.plan}><span>1 key cho 1 máy</span><b>Liên hệ</b></p>
            <div className={s.pair2}>
              <a className={s.cta} href={zalo} target="_blank" rel="noopener noreferrer">Nhắn Zalo</a>
              <a className={s.ghost} href={site.zaloGroup || `tel:${site.phoneHref}`} target="_blank" rel="noopener noreferrer">{site.zaloGroup ? 'Nhóm Zalo' : 'Gọi điện'}</a>
            </div>
            <a className={s.trial} href={zalo} target="_blank" rel="noopener noreferrer">Đăng ký dùng thử 3 ngày</a>
            <a className={s.top} href="#tai">Tải plugin</a>
          </div>
        </article>
      </section>
    </main>
  );
}
