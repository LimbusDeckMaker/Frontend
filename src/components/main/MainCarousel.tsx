"use client";

import { Carousel } from "@material-tailwind/react";
import Banner from "./Banner";

const MainCarousel = () => {
  return (
    <Carousel
      placeholder=""
      className="w-full h-full min-w-80"
      navigation={({ setActiveIndex, activeIndex, length }) => (
        <div className="absolute bottom-4 left-2/4  flex -translate-x-2/4 gap-2">
          {new Array(length).fill("").map((_, i) => (
            <span
              key={i}
              className={`block h-[2px] cursor-pointer rounded-2xl transition-all content-[''] ${
                activeIndex === i ? "w-8 bg-white" : "w-4 bg-white/50"
              }`}
              onClick={() => setActiveIndex(i)}
            />
          ))}
        </div>
      )}
      prevArrow={({ handlePrev }) => (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group hidden md:flex"
        >
          <Arrow handlePrev={handlePrev} />
        </button>
      )}
      nextArrow={({ handleNext }) => (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white rounded-full p-3 w-12 h-12 flex items-center justify-center transition-all duration-200 group hidden md:flex"
        >
          <Arrow />
        </button>
      )}
    >
      {/* 업데이트 */}

      <Banner
        imageUrl="https://dvc5zchnvfexa.cloudfront.net/돈키호테/Identity/로보토미 E.G.O::사랑과 증오의 이름으로/10312_gacksung.webp"
        spanText="200살 할머니의 \n위험 찬란한 마법소녀 도전기!"
        headingText="로보토미 E.G.O::사랑과 증오의 이름으로 돈키호테 추가"
        realeasedText="돈키호테 출시"
        linkPath="/identity/153"
        linkText="인격 정보 바로가기"
      />
      <Banner
        imageUrl="https://dvc5zchnvfexa.cloudfront.net/로쟈/Identity/로보토미 E.G.O::눈물로 벼려낸 검/10913_gacksung.webp"
        spanText="자, 봤지? 난 믿어주면… [배신]하지 않아"
        headingText="로보토미 E.G.O::눈물로 벼려낸 검 로쟈 추가"
        realeasedText="로쟈 출시"
        linkPath="/identity/152"
        linkText="인격 정보 바로가기"
      />
      {/* 신규 기능 */}
      {/* 발푸밤 리세 홍보 */}
      {/* <Banner
        imageUrl="https://limbus-image-bucket.s3.ap-northeast-2.amazonaws.com/%EB%A3%8C%EC%8A%88/Identity/%EB%A1%9C%EB%B3%B4%ED%86%A0%EB%AF%B8%20E.G.O::%EC%A0%81%EC%95%88%20%C2%B7%20%EC%B0%B8%ED%9A%8C/10410_gacksung.webp"
        spanText="신규 관리자를 위한"
        headingText="리세마라용 티어표 출시 (발푸밤 포함)"
        linkPath="/tier"
        linkText="리세 티어표 바로가기"
      /> */}
    </Carousel>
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
