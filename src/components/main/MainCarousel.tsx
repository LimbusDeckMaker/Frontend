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
          headingText:
            "길이 보이지 않을 때, 어디로 어떻게 나아가야 할지 모를 때. 그래서 길잡이가 있는 겁니다.",
          realeasedText: "길잡이 베르길리우스 추가?",
          linkPath: "/aprilFool",
          linkText: "??? 확인하기",
        },
      ] as const)
    : ([
        {
          imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Rodion/Identities/The%20House%20of%20Spiders%20The%20Thumb%20Nursefather/10916_gacksung.webp`,
          spanText: "",
          headingText:
            "걸리적거리니까, 비켜. 쯧. 이래서 [전쟁]도 안 겪어본 것들은…",
          realeasedText: "거미집 검지 아비 로쟈 추가",
          linkPath: "/identity/196",
          linkText: "인격 정보 바로가기",
        },
        {
          imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Heathcliff/Identities/The_House_of_Spiders_The_Thumb_Apprentice/10716_gacksung.webp`,
          spanText: "",
          headingText: "일대일 결투에선, [팔레르모]를 익힌 제가 유리합니다.",
          realeasedText: "거미집 검지 제자 히스클리프 추가",
          linkPath: "/identity/195",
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
    <div className="relative h-full w-full min-w-0 max-w-full overflow-hidden">
      <Flicking
        onReady={(e: ReadyEvent) => {
          setFlicking(e.currentTarget); // Flicking Core 인스턴스
        }}
        onChanged={(e: ChangedEvent) => setActiveIndex(e.index)}
        className="h-full w-full"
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
      <div className="absolute bottom-4 left-2/4 z-0 flex -translate-x-2/4 gap-2">
        {banners.map((_, i) => (
          <span
            key={i}
            className={`block h-[2px] cursor-pointer rounded-2xl transition-all ${
              activeIndex === i ? "w-8 bg-white" : "w-4 bg-white/50"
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
            className="group absolute left-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/30 p-3 transition-all duration-200 hover:bg-white"
            style={{ zIndex: 20 }}
          >
            <Arrow handlePrev={handlePrev} />
          </button>
          <button
            onClick={handleNext}
            className="group absolute right-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/30 p-3 transition-all duration-200 hover:bg-white"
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
      className="text-white transition-colors duration-200 group-hover:text-primary-300"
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
