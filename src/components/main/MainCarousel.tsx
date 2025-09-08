"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useEffect, useRef } from "react";
import Banner from "./Banner";
import "@egjs/react-flicking/dist/flicking.css";

const MainCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flicking, setFlicking] = useState<any>(null);
  const [showButtons, setShowButtons] = useState(false);
  const flickingRef = useRef<any>(null);

  useEffect(() => {
    const checkScreenSize = () => {
      setShowButtons(window.innerWidth >= 768);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const banners = [
    {
      imageUrl:
        "https://dvc5zchnvfexa.cloudfront.net/돈키호테/Identity/로보토미 E.G.O::사랑과 증오의 이름으로/10312_gacksung.webp",
      spanText: "200살 할머니의 \n위험 찬란한 마법소녀 도전기!",
      headingText: "로보토미 E.G.O::사랑과 증오의 이름으로 돈키호테 추가",
      realeasedText: "돈키호테 출시",
      linkPath: "/identity/153",
      linkText: "인격 정보 바로가기",
    },
    {
      imageUrl:
        "https://dvc5zchnvfexa.cloudfront.net/로쟈/Identity/로보토미 E.G.O::눈물로 벼려낸 검/10913_gacksung.webp",
      spanText: "자, 봤지? 난 믿어주면… [배신]하지 않아",
      headingText: "로보토미 E.G.O::눈물로 벼려낸 검 로쟈 추가",
      realeasedText: "로쟈 출시",
      linkPath: "/identity/152",
      linkText: "인격 정보 바로가기",
    },
  ];

  const handlePrev = () => {
    console.log("Prev clicked, flicking:", flickingRef.current);
    if (flickingRef.current) {
      try {
        flickingRef.current.prev();
      } catch (err) {
        console.error("Prev error:", err);
      }
    }
  };

  const handleNext = () => {
    console.log("Next clicked, flicking:", flickingRef.current);
    if (flickingRef.current) {
      try {
        flickingRef.current.next();
      } catch (err) {
        console.error("Next error:", err);
      }
    }
  };

  const handleMove = (e: any) => {
    console.log("Move event:", e);
    setActiveIndex(e.index);
  };

  const handleDotClick = (index: number) => {
    console.log("Dot clicked:", index, "flicking:", flickingRef.current);
    if (flickingRef.current) {
      try {
        flickingRef.current.moveTo(index);
      } catch (err) {
        console.error("MoveTo error:", err);
      }
    }
  };

  return (
    <div className="relative w-full h-full min-w-80 overflow-hidden">
      <Flicking
        ref={flickingRef}
        onMove={handleMove}
        onReady={(e: any) => {
          console.log("Flicking ready:", e);
          setFlicking(e.current);
          flickingRef.current = e.current;
        }}
        onChanged={(e: any) => {
          console.log("Flicking changed:", e);
          setActiveIndex(e.index);
        }}
        className="w-full h-full"
        circular={true}
        autoResize={true}
        duration={500}
        horizontal={true}
        bound={true}
        renderOnlyVisible={false}
      >
        {banners.map((banner, index) => (
          <div
            key={index}
            className="w-full"
            style={{
              width: "100%",
              flexShrink: 0,
            }}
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
      <div
        className="absolute bottom-4 left-2/4 flex -translate-x-2/4 gap-2 z-20"
        style={{ zIndex: 20 }}
      >
        {banners.map((_, i) => (
          <span
            key={i}
            className={`block h-[2px] cursor-pointer rounded-2xl transition-all content-[''] ${
              activeIndex === i ? "w-8 bg-white" : "w-4 bg-white/50"
            }`}
            onClick={() => handleDotClick(i)}
          />
        ))}
      </div>

      {/* 이전 버튼 */}
      {showButtons && (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group"
          style={{ zIndex: 20 }}
        >
          <Arrow handlePrev={handlePrev} />
        </button>
      )}

      {/* 다음 버튼 */}
      {showButtons && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group"
          style={{ zIndex: 20 }}
        >
          <Arrow />
        </button>
      )}
    </div>
  );
};

interface ArrowProps {
  handlePrev?: () => void;
}

const Arrow = ({ handlePrev }: ArrowProps) => {
  // handlePrev가 있으면 왼쪽 화살표 없으면 오른쪽 화살표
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
