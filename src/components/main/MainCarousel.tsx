"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useEffect, useRef, useCallback } from "react";
import Banner from "./Banner";
import "@egjs/react-flicking/dist/flicking.css";

const MainCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flickingInstance, setFlickingInstance] = useState<any>(null);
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

  // Flicking ref가 제대로 설정되었는지 확인
  useEffect(() => {
    if (flickingInstance) {
      console.log("Flicking instance is now available:", flickingInstance);
    }
  }, [flickingInstance]);

  // ref가 설정된 후 인스턴스 가져오기
  useEffect(() => {
    if (flickingRef.current && !flickingInstance) {
      console.log("Setting flicking instance from ref:", flickingRef.current);
      setFlickingInstance(flickingRef.current);
    }
  }, [flickingInstance]);

  const banners = [
    {
      imageUrl:
        "https://dvc5zchnvfexa.cloudfront.net/이상/Identity/흑수 - 오 필두/10114_gaksung.webp",
      spanText: "이것이[말]의 행진이요.",
      headingText: "흑수 - 오 필두 이상 추가",
      realeasedText: "이상 출시",
      linkPath: "/identity/157",
      linkText: "인격 정보 바로가기",
    },
    {
      imageUrl:
        "https://dvc5zchnvfexa.cloudfront.net/싱클레어/Identity/흑수 - 유/11013_gaksung.webp",
      spanText: "[횃대]에서 내려, 전장으로.",
      headingText: "흑수 - 유 싱클레어 추가",
      realeasedText: "싱클레어 출시",
      linkPath: "/identity/156",
      linkText: "인격 정보 바로가기",
    },
  ];

  const handlePrev = useCallback(() => {
    console.log("Prev clicked, flickingInstance:", flickingInstance);
    console.log("flickingRef.current:", flickingRef.current);

    const instance = flickingInstance || flickingRef.current;
    if (instance) {
      try {
        instance.prev();
      } catch (err) {
        console.error("Prev error:", err);
      }
    } else {
      console.warn("Flicking instance is not available");
    }
  }, [flickingInstance]);

  const handleNext = useCallback(() => {
    console.log("Next clicked, flickingInstance:", flickingInstance);
    console.log("flickingRef.current:", flickingRef.current);

    const instance = flickingInstance || flickingRef.current;
    if (instance) {
      try {
        instance.next();
      } catch (err) {
        console.error("Next error:", err);
      }
    } else {
      console.warn("Flicking instance is not available");
    }
  }, [flickingInstance]);

  const handleMove = (e: any) => {
    console.log("Move event:", e);
    setActiveIndex(e.index);
  };

  const handleDotClick = useCallback(
    (index: number) => {
      console.log("Dot clicked:", index, "flickingInstance:", flickingInstance);
      console.log("flickingRef.current:", flickingRef.current);

      const instance = flickingInstance || flickingRef.current;
      if (instance) {
        try {
          instance.moveTo(index);
        } catch (err) {
          console.error("MoveTo error:", err);
        }
      } else {
        console.warn("Flicking instance is not available for dot click");
      }
    },
    [flickingInstance]
  );

  return (
    <div className="relative w-full h-full min-w-80 overflow-hidden">
      <Flicking
        ref={flickingRef}
        onMove={handleMove}
        onReady={(e: any) => {
          console.log("Flicking ready:", e);
          console.log("e.current:", e.current);
          console.log("e.currentTarget:", e.currentTarget);
          console.log(
            "e.currentTarget._vanillaFlicking:",
            e.currentTarget._vanillaFlicking
          );

          // vanillaFlicking 인스턴스 사용
          const instance =
            e.currentTarget._vanillaFlicking || e.current || e.currentTarget;
          console.log("Final instance:", instance);
          setFlickingInstance(instance);
          flickingRef.current = instance;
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
