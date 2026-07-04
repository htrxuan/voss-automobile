/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // mobile.de image CDN — adjust once real feed is wired
      { protocol: "https", hostname: "img.classistatic.de" },
      { protocol: "https", hostname: "*.mobile.de" }
    ]
  }
};

export default nextConfig;
