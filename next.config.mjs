/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Cho phép mở bản xem trước (npm run dev) từ điện thoại cùng mạng Wi-Fi. Không ảnh hưởng bản chính thức.
  allowedDevOrigins: ['192.168.1.40'],
  async redirects() {
    return [{ source: '/', destination: '/vi', permanent: true }];
  },
};

export default nextConfig;
