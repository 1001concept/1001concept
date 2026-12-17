import { notFound } from 'next/navigation';
import { downloadReady, newest } from '@/lib/key-download';
import Logo from '@/components/Logo';
import { Compare, Download, Tool } from './TaiPlugin';
import s from './tai.module.css';

export const dynamic = 'force-dynamic';

export default async function Page() {
  if (!downloadReady()) notFound();
  const files = await newest();
  const info = (f) => (f ? { version: f.version, mb: Math.max(0.1, f.size / 1048576) } : null);

  return (
    <main className={s.page}>
      <section className={s.hero}>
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
          <p className={s.small}>Công cụ nội bộ của 1001Concept. Cài xong cần được duyệt key mới dùng được.</p>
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
    </main>
  );
}
