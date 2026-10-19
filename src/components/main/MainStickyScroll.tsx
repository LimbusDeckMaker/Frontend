"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** 이 투명도 미만이면 hero 클릭 차단 — 안 보이는 링크가 눌리지 않게 */
const HERO_INTERACTIVE_MIN_OPACITY = 0.05;

interface MainStickyScrollProps {
  /** 첫 화면 — 화면 상단에 고정된 채 스크롤에 따라 점점 흐려짐(fade out) */
  hero: ReactNode;
  /** 이후 콘텐츠 — 일반 스크롤 */
  children: ReactNode;
}

/**
 * Sticky Hero fade out.
 * 진행도 0 = 콘텐츠 상단이 화면 하단에 닿음(hero 불투명), 1 = 콘텐츠 상단이 화면 상단에 닿음(hero 완전히 투명).
 * 부모 flex 컨테이너의 직계 자식으로 렌더(fragment) — hero의 sticky 범위가 부모 전체가 됨.
 */
const MainStickyScroll = ({ hero, children }: MainStickyScrollProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: contentRef,
    offset: ["start end", "start start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroPointerEvents = useTransform(heroOpacity, (opacity) =>
    opacity < HERO_INTERACTIVE_MIN_OPACITY ? "none" : "auto"
  );

  return (
    <>
      <motion.div
        style={{ opacity: heroOpacity, pointerEvents: heroPointerEvents }}
        // header(메인에서 sticky) 바로 아래에 고정 — --main-header-h는 globals.css
        className="sticky top-[var(--main-header-h)]"
      >
        {hero}
      </motion.div>
      <div ref={contentRef} className="relative z-10 flex flex-col gap-3 pb-1 md:pb-10">
        {children}
      </div>
    </>
  );
};

export default MainStickyScroll;
