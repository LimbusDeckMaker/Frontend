import type { CSSProperties } from "react";
import BannerScrollIcon from "@/components/main/banner/BannerScrollIcon";
import MainCarousel from "@/components/main/banner/MainCarousel";

/** 배너 최대 폭(px) — 시안(1920px) 1:1 */
const BANNER_MAX_WIDTH = 1920;

/** 배너 크기 배율 — 1 = 화면 꽉 차게(최대 BANNER_MAX_WIDTH), 0.5 = 1/2. md 이상에만 적용(모바일은 화면 폭). 배너 최소 크기(--u 0.45px)에 걸리면 배율보다 커질 수 있음 */
const BANNER_SCALE = 1;

/**
 * CSS 변수로 Tailwind 클래스에 값 전달 (CSSProperties는 커스텀 속성 타입이 없어 단언)
 * --banner-frame: 화면 폭(세로 스크롤바 제외), 최대 BANNER_MAX_WIDTH.
 *   100vw는 스크롤바 폭을 포함해 배너가 화면보다 넓어지므로, 메인 페이지 body를 container로 두고(globals.css) 100cqw = body 폭을 사용.
 *   이 요소 자신의 container-type은 자기 속성에 적용되지 않아 가장 가까운 상위 container(body) 기준으로 계산됨.
 */
export const SCALE_STYLE = {
  "--banner-scale": BANNER_SCALE,
  "--banner-frame": `min(100cqw, ${BANNER_MAX_WIDTH}px)`,
} as CSSProperties;

/**
 * 배너 (sticky·스크롤 변형은 MainStickyScroll이 담당). 플로팅 nav는 스크롤해도 보여야 해 배너 밖(page.tsx)에서 화면 고정으로 렌더.
 * 폭: 레이아웃 컨테이너(max-w-7xl + 패딩)를 벗어나 화면 기준으로 확장.
 *   margin-left = 컨테이너 폭 50% − 배너 폭 50% (넓어진 블록은 mx-auto로 가운데 정렬되지 않음)
 * 높이: md 이상 화면 높이 − header(--main-header-h, globals.css). 주소창 변화로 흔들리지 않게 svh 사용.
 *   모바일은 시안(390×475) 비율, 화면 높이 − header를 넘지 않음.
 * --u: 시안 1px → 배너 폭 기준 길이. 사용처에서 가장 가까운 container(이 요소)의 cqw로 계산됨.
 *   모바일 시안 390px 기준(넓은 모바일에서 과하게 커지지 않도록 480px 폭 기준 상한) / md 이상 시안 1920px 기준(좁은 화면 하한 0.45px).
 */
export default function BannerSection() {
  return (
    <div
      className="relative h-[min(calc(var(--banner-frame)*475/390),calc(100svh-var(--main-header-h)))] ml-[calc(50%-var(--banner-frame)/2)] w-[var(--banner-frame)] overflow-hidden [--u:min(calc(100cqw/390),calc(480px/390))] [container-type:inline-size] md:h-[calc(100svh-var(--main-header-h))] md:ml-[calc(50%-var(--banner-scale)*var(--banner-frame)/2)] md:w-[calc(var(--banner-scale)*var(--banner-frame))] md:[--u:max(calc(100cqw/1920),0.45px)]"
      style={SCALE_STYLE}
    >
      <MainCarousel />
      <BannerScrollIcon />
    </div>
  );
}
