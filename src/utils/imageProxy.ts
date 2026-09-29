// CDN(R2)은 Cloudflare Transform Rule로 Access-Control-Allow-Origin: * 를 응답 → 프록시 없이 html2canvas 캡처 가능
// NEXT_PUBLIC_CDN_URL은 끝에 "/" 없이 설정
const CDN_ORIGIN = process.env.NEXT_PUBLIC_CDN_URL ?? "https://image.baslimbus.info";
// 다른 페이지에서 CORS 헤더 없이 1년 캐시된 응답을 캡처가 재사용하지 않도록 URL 분리
const CORS_CACHE_KEY = "cors=1";

export const toImageProxyUrl = (src: string) => {
  const trimmedSrc = src.trim();

  if (!/^https?:\/\//i.test(trimmedSrc)) {
    return trimmedSrc;
  }

  if (trimmedSrc.startsWith(`${CDN_ORIGIN}/`)) {
    return `${trimmedSrc}${trimmedSrc.includes("?") ? "&" : "?"}${CORS_CACHE_KEY}`;
  }

  // CORS 헤더 없는 외부 호스트(S3·CloudFront·gstatic)만 프록시 경유
  return `/api/image-proxy?url=${encodeURIComponent(trimmedSrc)}`;
};
