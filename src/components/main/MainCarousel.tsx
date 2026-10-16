"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useCallback } from "react";
import Banner, { type BannerData } from "./Banner";
import MainSubNav from "./MainSubNav";
import "@egjs/react-flicking/dist/flicking.css";
import type FlickingCore from "@egjs/flicking";
import type { ReadyEvent, ChangedEvent } from "@egjs/flicking";

import moment from "moment-timezone";

const MainCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flicking, setFlicking] = useState<FlickingCore | null>(null);

  const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";
  const banners: BannerData[] = aprilFool
    ? [
        {
          imageUrl: "/assets/event/배길수말.webp",
          title: "길잡이 베르길리우스 추가?",
          linkPath: "/aprilFool",
          linkText: "??? 확인하기",
        },
      ]
    : [
        {
          imageUrl: "/assets/banner/baneer.webp",
          title: "오트쿠튀르::르루주 붉은 신",
          linkPath: "/identity/205",
          linkText: "도감 바로가기",
          emblemUrl: "/assets/banner/sinclair_emblem.png",
        },
        // {
        //   imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Ryoshu/Identities/Haute%20Couture%20Le%20Noir%20Footwear%20Hall/10416_gacksung.webp`,
        //   title: "오트쿠튀르::르누아르 신발관",
        //   linkPath: "/identity/202",
        //   linkText: "도감 바로가기",
        // },
      ];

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
    // --u: 시안(1920px) 1px → 배너 폭 기준 길이. 좁은 화면에서 너무 작아지지 않도록 하한 0.45px
    <div className="relative h-full w-full min-w-0 max-w-full overflow-hidden [--u:max(calc(100cqw/1920),0.45px)] [container-type:inline-size]">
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
        renderOnlyVisible={false}
      >
        {banners.map((banner, index) => (
          <div
            key={index}
            className="w-full min-w-0 max-w-full"
            style={{ width: "100%", flexShrink: 0 }}
          >
            <Banner {...banner} isPriority={index === 0} />
          </div>
        ))}
      </Flicking>

      <MainSubNav />

      {/* 네비게이션 도트 */}
      <div className="absolute bottom-[calc(var(--u)*33)] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[calc(var(--u)*10)]">
        {banners.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1}번 배너`}
            aria-current={activeIndex === i}
            className={`block h-[calc(var(--u)*5)] rounded-full bg-primary-200 transition-all ${
              activeIndex === i
                ? "w-[calc(var(--u)*25)] opacity-70"
                : "w-[calc(var(--u)*5)] opacity-50"
            }`}
            onClick={() => handleDotClick(i)}
          />
        ))}
      </div>
    </div>
  );
};

export default MainCarousel;
