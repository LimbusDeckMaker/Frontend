import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 이미지 설정 (unoptimized — 최적화 없이 원본 서빙)
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "dvc5zchnvfexa.cloudfront.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
      },
      {
        protocol: "https",
        hostname: "image.baslimbus.info",
        port: "",
        pathname: "/**",
      },
    ],
  },

  // 정적 파일 및 캐시 헤더 설정
  async headers() {
    return [
      {
        source: "/assets/:path*", // /public/assets 경로에 캐싱 헤더 추가
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable", // 1년간 캐싱
          },
        ],
      },
      {
        source: "/fonts/:path*", // /public/fonts 경로에도 캐싱 적용
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
