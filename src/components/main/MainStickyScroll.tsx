"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";

/** 이 투명도 미만이면 hero 클릭 차단 — 안 보이는 링크가 눌리지 않게 */
const HERO_INTERACTIVE_MIN_OPACITY = 0.05;

/** 메인 header(Header의 data-main-header) sticky top. 0 = 고정, 음수 = 그만큼 위로 밀려 올라감 */
const HEADER_SELECTOR = "[data-main-header]";
const HEADER_OFFSET_VAR = "--main-header-offset";

interface MainStickyScrollProps {
  /** 첫 화면 — 화면 상단에 고정된 채 스크롤에 따라 점점 흐려짐(fade out) */
  hero: ReactNode;
  /** 이후 콘텐츠 — 일반 스크롤 */
  children: ReactNode;
}

/**
 * Sticky Hero fade out.
 * 스크롤 0 = hero 불투명, hero 높이만큼 스크롤 = 콘텐츠가 hero를 덮음(완전히 투명).
 * hero 높이 기준이라 hero가 화면보다 짧은 모바일(시안 비율 배너)에서도 첫 화면은 불투명.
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
  const heroHeight = useMotionValue(0);
  const { scrollY } = useScroll();

  const heroOpacity = useTransform([scrollY, heroHeight], ([y, height]: number[]) =>
    height > 0 ? Math.max(0, 1 - y / height) : 1
  );
  const heroPointerEvents = useTransform(heroOpacity, (opacity) =>
    opacity < HERO_INTERACTIVE_MIN_OPACITY ? "none" : "auto"
  );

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
  useMotionValueEvent(scrollY, "change", updateHeaderOffset);

  useEffect(() => {
    const hero = heroRef.current;
    const header = document.querySelector<HTMLElement>(HEADER_SELECTOR);
    headerRef.current = header;
    if (!hero) return;

    // 최초 observe 시에도 호출됨 — 스크롤 위치가 복원된 직후에는 framer scrollY가 아직 0일 수 있어 window.scrollY 사용
    const observer = new ResizeObserver(() => {
      heroHeight.set(hero.offsetHeight);
      updateHeaderOffset(window.scrollY);
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      header?.style.removeProperty(HEADER_OFFSET_VAR);
      headerRef.current = null;
      headerOffsetRef.current = null;
    };
  }, [heroHeight, updateHeaderOffset]);

  return (
    <>
      <motion.div
        ref={heroRef}
        style={{ opacity: heroOpacity, pointerEvents: heroPointerEvents }}
        // header(메인에서 sticky) 바로 아래에 고정 — --main-header-h는 globals.css
        className="sticky top-[var(--main-header-h)]"
      >
        {hero}
      </motion.div>
      <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-col gap-[min(calc(100vw*75/390),calc(480px*75/390))] px-2 pb-1 pt-[calc(min(calc(100vw*75/390),calc(480px*75/390))-0.75rem)] md:max-w-none md:gap-3 md:px-0 md:pb-10 md:pt-0">
        {children}
      </div>
    </>
  );
};

export default MainStickyScroll;
