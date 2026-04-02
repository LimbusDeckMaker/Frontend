"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useEffect, useCallback } from "react";
import Banner from "./Banner";
import "@egjs/react-flicking/dist/flicking.css";
import type FlickingCore from "@egjs/flicking";
import type { ReadyEvent, ChangedEvent } from "@egjs/flicking";

import moment from "moment-timezone";

const MainCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flicking, setFlicking] = useState<FlickingCore | null>(null);
  const [showButtons, setShowButtons] = useState(false);

  const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";
  const banners = aprilFool
    ? ([
      {
        imageUrl: "/assets/event/배길수말.webp",
        spanText: "",
        headingText: "길이 보이지 않을 때, 어디로 어떻게 나아가야 할지 모를 때. 그래서 길잡이가 있는 겁니다.",
        realeasedText: "길잡이 베르길리우스 추가?",
        linkPath: "/aprilFool",
        linkText: "??? 확인하기",
      },
    ] as const)
    : ([
      {
        imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Hong_Lu/Identities/The%20House%20of%20Spiders%20The%20Ring%20Nursefather/10614_gacksung.webp`,
        spanText: "",
        headingText: "[감상](은)는 어떤가요!",
        realeasedText: "거미집 약지 아비 홍루 추가",
        linkPath: "/identity/181",
        linkText: "인격 정보 바로가기",
      }, {
        imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Faust/Identities/The%20House%20of%20Spiders%20The%20Ring%20Apprentice/10215_gacksung.webp`,
        spanText: "",
        headingText: "두려우신가요, [파시아]?",
        realeasedText: "거미집 약지 제자 파우스트 추가",
        linkPath: "/identity/180",
        linkText: "인격 정보 바로가기",
      },
    ] as const);

  useEffect(() => {
    const updateButtonVisibility = () =>
      setShowButtons(window.innerWidth >= 768 && banners.length > 1);

    updateButtonVisibility();
    window.addEventListener("resize", updateButtonVisibility);
    return () => window.removeEventListener("resize", updateButtonVisibility);
  }, [banners.length]);

  const handlePrev = useCallback(() => {
    if (!flicking) return;
    void flicking
      .prev()
      .catch((err: unknown) => console.error("Prev error:", err));
  }, [flicking]);

  const handleNext = useCallback(() => {
    if (!flicking) return;
    void flicking
      .next()
      .catch((err: unknown) => console.error("Next error:", err));
  }, [flicking]);

  const handleDotClick = useCallback(
    (index: number) => {
      if (!flicking) return;
      void flicking
        .moveTo(index)
        .catch((err: unknown) => console.error("MoveTo error:", err));
    },
    [flicking]
  );

  return (
    <div className="relative w-full h-full min-w-0 max-w-full overflow-hidden">
      <Flicking
        onReady={(e: ReadyEvent) => {
          setFlicking(e.currentTarget); // Flicking Core 인스턴스
        }}
        onChanged={(e: ChangedEvent) => setActiveIndex(e.index)}
        className="w-full h-full"
        circular
        autoResize
        duration={500}
        horizontal
        bound
        renderOnlyVisible={false}
      >
        {banners.map((banner, index) => (
          <div
            key={index}
            className="w-full min-w-0 max-w-full"
            style={{ width: "100%", flexShrink: 0 }}
          >
            <Banner
              imageUrl={banner.imageUrl}
              spanText={banner.spanText}
              headingText={banner.headingText}
              realeasedText={banner.realeasedText}
              linkPath={banner.linkPath}
              linkText={banner.linkText}
            />
          </div>
        ))}
      </Flicking>

      {/* 네비게이션 도트 */}
      <div className="absolute bottom-4 left-2/4 flex -translate-x-2/4 gap-2 z-0">
        {banners.map((_, i) => (
          <span
            key={i}
            className={`block h-[2px] cursor-pointer rounded-2xl transition-all ${activeIndex === i ? "w-8 bg-white" : "w-4 bg-white/50"
              }`}
            onClick={() => handleDotClick(i)}
          />
        ))}
      </div>

      {/* 이전/다음 버튼 */}
      {showButtons && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group"
            style={{ zIndex: 20 }}
          >
            <Arrow handlePrev={handlePrev} />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group"
            style={{ zIndex: 20 }}
          >
            <Arrow />
          </button>
        </>
      )}
    </div>
  );
};

interface ArrowProps {
  handlePrev?: () => void;
}

const Arrow = ({ handlePrev }: ArrowProps) => {
  const isLeftArrow = !!handlePrev;
  return (
    <svg
      width="32"
      height="40"
      viewBox={isLeftArrow ? "3 0 24 32" : "-3 0 24 32"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-white group-hover:text-primary-300 transition-colors duration-200"
    >
      <path
        d={isLeftArrow ? "M18 26L8 16L18 6" : "M6 26L16 16L6 6"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default MainCarousel;
