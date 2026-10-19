import type { CSSProperties } from "react";
import MainCarousel from "@/components/main/MainCarousel";
import MainSubNav from "@/components/main/MainSubNav";

/** 배너 크기 배율 — 1 = 원래 크기, 0.5 = 1/2. md 이상에만 적용(모바일은 전체 폭). 콘텐츠 폭 기준. 배너 최소 크기(--u 0.45px)에 걸리면 배율보다 커질 수 있음 */
const BANNER_SCALE = 1;

/** CSS 변수로 Tailwind 클래스에 배율 전달 (CSSProperties는 커스텀 속성 타입이 없어 단언) */
const SCALE_STYLE = { "--banner-scale": BANNER_SCALE } as CSSProperties;

/** 배너와 같은 폭(콘텐츠 폭 × BANNER_SCALE) */
const BANNER_WIDTH_CLASS = "mx-auto w-full md:w-[calc(var(--banner-scale)*100%)]";

/**
 * 배너 + 플로팅 nav.
 * --u: 시안(1920px) 1px → 배너 폭 기준 길이. 좁은 화면에서 너무 작아지지 않도록 하한 0.45px.
 * 사용처(배너·nav)마다 가장 가까운 container(각 폭 래퍼)의 cqw로 계산되므로 contents 래퍼에 한 번만 정의.
 * nav는 높이 0 sticky 래퍼(배너 상단에 위치) 안에 absolute로 배치 — 처음엔 배너 위 시안 위치, 스크롤하면 화면 상단 기준으로 따라다님.
 * -mb-3: 부모 gap-3 상쇄
 */
export default function BannerSection() {
  return (
    <div className="contents [--u:max(calc(100cqw/1920),0.45px)]" style={SCALE_STYLE}>
      <div
        className={`sticky top-0 z-10 -mb-3 h-0 ${BANNER_WIDTH_CLASS} [container-type:inline-size]`}
      >
        <MainSubNav />
      </div>
      <div
        className={`relative overflow-hidden rounded-md ${BANNER_WIDTH_CLASS} [container-type:inline-size]`}
      >
        <MainCarousel />
      </div>
    </div>
  );
}
