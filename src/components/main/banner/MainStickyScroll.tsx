"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useMotionValue, useMotionValueEvent, useScroll } from "framer-motion";

/** 메인 header(Header의 data-main-header) sticky top. 0 = 고정, 음수 = 그만큼 위로 밀려 올라감 */
const HEADER_SELECTOR = "[data-main-header]";
const HEADER_OFFSET_VAR = "--main-header-offset";

/** 사이드 광고(Layout의 [data-side-ad]) — 배너(hero)가 보이는 구간은 가리고 콘텐츠 영역 시작점부터 보이게 clip. 값은 콘텐츠 배경 상단의 뷰포트 y(px) */
const SIDE_AD_SELECTOR = "[data-side-ad]";
const CONTENT_TOP_VAR = "--main-content-top";
/** 콘텐츠 배경(::before)이 콘텐츠 상단보다 위로 늘어난 높이 (before:-top-3 = 0.75rem) */
const CONTENT_BG_EXTEND_PX = 12;

interface MainStickyScrollProps {
  /** 첫 화면 — 화면 상단에 고정, 이후 콘텐츠가 위로 덮음 */
  hero: ReactNode;
  /** 이후 콘텐츠 — 일반 스크롤 */
  children: ReactNode;
}

/**
 * Sticky Hero.
 * 콘텐츠는 배경(primary-500)을 가진 채 스크롤되며 고정된 hero를 덮음(hero는 흐려지지 않음).
 *   배경은 ::before로 화면 폭(100cqw = body 폭, globals.css)까지 확장 — 콘텐츠 폭(레이아웃 컨테이너)보다 넓은 full-bleed 배너를 가리기 위함.
 *   위로 부모 gap-3(-top-3)만큼 늘려 hero 바로 아래부터 덮음. z-10이 stacking context라 -z-10 배경은 콘텐츠 아래에만 깔림.
 * header 고정도 hero 구간까지만 — hero 높이를 넘겨 스크롤한 만큼 header sticky top을 음수로 줘 콘텐츠와 함께 올라가게 함.
 *   오프셋은 header 요소에만 쓰고(:root에 쓰면 매 프레임 문서 전체 스타일 재계산) 값이 바뀔 때만, header가 다 가려지면 더 쓰지 않음.
 * hero 높이는 ResizeObserver로 캐시 — 스크롤 프레임마다 레이아웃을 읽지 않음.
 * 부모 flex 컨테이너의 직계 자식으로 렌더(fragment) — hero의 sticky 범위가 부모 전체가 됨.
 * 콘텐츠(모바일): 시안(390px) 섹션 간격 75 — 위 간격은 부모 gap-3(12)과 합쳐 75. 좌우 여백은 Layout px-3과 합쳐 20.
 *   넓은 모바일(태블릿 세로 등)에서 시안 단위가 과하게 커지지 않도록 콘텐츠 폭 최대 480(간격도 480 기준 상한).
 */
const MainStickyScroll = ({ hero, children }: MainStickyScrollProps) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const headerOffsetRef = useRef<number | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sideAdsRef = useRef<HTMLElement[]>([]);
  const contentDocTopRef = useRef(0);
  const contentTopRef = useRef<number | null>(null);
  const heroHeight = useMotionValue(0);
  const { scrollY } = useScroll();

  const updateHeaderOffset = useCallback(
    (y: number) => {
      const header = headerRef.current;
      if (!header) return;
      const offset = Math.max(Math.min(0, heroHeight.get() - y), -header.offsetHeight);
      if (offset === headerOffsetRef.current) return;
      headerOffsetRef.current = offset;
      header.style.setProperty(HEADER_OFFSET_VAR, `${offset}px`);
    },
    [heroHeight]
  );

  // 콘텐츠 배경 상단의 뷰포트 y(0 하한) — 문서 y는 ResizeObserver에서 캐시, 스크롤 프레임마다 레이아웃을 읽지 않음
  const updateSideAdClip = useCallback((y: number) => {
    const contentTop = Math.max(0, contentDocTopRef.current - y);
    if (contentTop === contentTopRef.current) return;
    contentTopRef.current = contentTop;
    sideAdsRef.current.forEach((ad) => ad.style.setProperty(CONTENT_TOP_VAR, `${contentTop}px`));
  }, []);

  const handleScroll = useCallback(
    (y: number) => {
      updateHeaderOffset(y);
      updateSideAdClip(y);
    },
    [updateHeaderOffset, updateSideAdClip]
  );
  useMotionValueEvent(scrollY, "change", handleScroll);

  useEffect(() => {
    const hero = heroRef.current;
    const content = contentRef.current;
    const header = document.querySelector<HTMLElement>(HEADER_SELECTOR);
    headerRef.current = header;
    const sideAds = Array.from(document.querySelectorAll<HTMLElement>(SIDE_AD_SELECTOR));
    sideAdsRef.current = sideAds;
    if (!hero || !content) return;

    // 최초 observe 시에도 호출됨 — 스크롤 위치가 복원된 직후에는 framer scrollY가 아직 0일 수 있어 window.scrollY 사용
    const observer = new ResizeObserver(() => {
      heroHeight.set(hero.offsetHeight);
      contentDocTopRef.current =
        content.getBoundingClientRect().top + window.scrollY - CONTENT_BG_EXTEND_PX;
      handleScroll(window.scrollY);
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      header?.style.removeProperty(HEADER_OFFSET_VAR);
      sideAds.forEach((ad) => ad.style.removeProperty(CONTENT_TOP_VAR));
      headerRef.current = null;
      headerOffsetRef.current = null;
      sideAdsRef.current = [];
      contentTopRef.current = null;
    };
  }, [heroHeight, handleScroll]);

  return (
    <>
      <div
        ref={heroRef}
        // header(메인에서 sticky) 바로 아래에 고정 — --main-header-h는 globals.css
        className="sticky top-[var(--main-header-h)]"
      >
        {hero}
      </div>
      <div ref={contentRef} className="relative z-10 mx-auto before:absolute before:-top-3 before:bottom-0 before:left-1/2 before:-z-10 before:w-[100cqw] before:-translate-x-1/2 before:bg-primary-500 before:content-[''] flex w-full max-w-[480px] flex-col gap-[min(calc(100vw*75/390),calc(480px*75/390))] px-2 pb-1 pt-[calc(min(calc(100vw*75/390),calc(480px*75/390))-0.75rem)] md:max-w-none md:gap-3 md:px-0 md:pb-10 md:pt-0">
        {children}
      </div>
    </>
  );
};

export default MainStickyScroll;
