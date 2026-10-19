"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";

/** 이 투명도 미만이면 hero 클릭 차단 — 안 보이는 링크가 눌리지 않게 */
const HERO_INTERACTIVE_MIN_OPACITY = 0.05;

/** 메인 header sticky top(Header가 사용). 0 = 고정, 음수 = 그만큼 위로 밀려 올라감 */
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
 * header 고정도 hero 구간까지만 — hero 높이를 넘겨 스크롤한 만큼 header sticky top을 음수로 줘 콘텐츠와 함께 올라가게 함(HEADER_OFFSET_VAR).
 * 부모 flex 컨테이너의 직계 자식으로 렌더(fragment) — hero의 sticky 범위가 부모 전체가 됨.
 * 콘텐츠 간격: 모바일 시안(390px) 섹션 간격 75 — 위 간격은 부모 gap-3(12)과 합쳐 75. 좌우 여백은 Layout px-3과 합쳐 20.
 */
const MainStickyScroll = ({ hero, children }: MainStickyScrollProps) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  const heroOpacity = useTransform(scrollY, (y) => {
    const heroHeight = heroRef.current?.offsetHeight ?? 0;
    return heroHeight > 0 ? Math.max(0, 1 - y / heroHeight) : 1;
  });
  const heroPointerEvents = useTransform(heroOpacity, (opacity) =>
    opacity < HERO_INTERACTIVE_MIN_OPACITY ? "none" : "auto"
  );

  const updateHeaderOffset = (y: number) => {
    const heroHeight = heroRef.current?.offsetHeight ?? 0;
    document.documentElement.style.setProperty(
      HEADER_OFFSET_VAR,
      `${Math.min(0, heroHeight - y)}px`
    );
  };
  useMotionValueEvent(scrollY, "change", updateHeaderOffset);
  // 새로고침으로 스크롤 위치가 복원된 경우 대비 초기값 + 메인 이탈 시 정리
  useEffect(() => {
    updateHeaderOffset(scrollY.get());
    return () => {
      document.documentElement.style.removeProperty(HEADER_OFFSET_VAR);
    };
  }, [scrollY]);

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
      <div className="relative z-10 flex flex-col gap-[calc(100vw*75/390)] px-2 pb-1 pt-[calc(100vw*75/390-0.75rem)] md:gap-3 md:px-0 md:pb-10 md:pt-0">
        {children}
      </div>
    </>
  );
};

export default MainStickyScroll;
