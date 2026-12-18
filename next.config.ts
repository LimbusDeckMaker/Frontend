import type { NextConfig } from "next";
import { resolveBackendUrl } from "./src/lib/backendUrl";

// 백엔드(Spring)로 프록시할 경로 — 브라우저는 동일 출처(baslimbus.info)로만 요청해
// 백엔드가 내려주는 Set-Cookie(accessToken)가 이 호스트에 붙는다.
const BACKEND_PROXY_PATHS = [
  "/oauth2/:path*", // OAuth2 시작 (/oauth2/authorization/discord)
  "/login/oauth2/:path*", // Discord 콜백
  "/auth/:path*", // /auth/me, /auth/logout
  "/api/posts/:path*", // 리뷰 API
];

const nextConfig: NextConfig = {
  // standalone 출력 모드 — Railway 배포용
  output: "standalone",

  // 백엔드 프록시. 대상은 서버 전용 BACKEND_URL (빌드 시점에 확정됨 — Dockerfile ARG 참고)
  async rewrites() {
    const backendUrl = resolveBackendUrl(process.env);
    if (!backendUrl) return [];
    return BACKEND_PROXY_PATHS.map((source) => ({
      source,
      destination: `${backendUrl}${source}`,
    }));
  },

  // www → apex 도메인 영구 리다이렉트
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.baslimbus.info" }],
        destination: "https://baslimbus.info/:path*",
        permanent: true,
      },
    ];
  },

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
