"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import Banner, { type BannerData } from "./Banner";
import { getYoutube } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import type { YoutubeVideo } from "@/interfaces/main";
import "@egjs/react-flicking/dist/flicking.css";
import type FlickingCore from "@egjs/flicking";
import type { ReadyEvent, ChangedEvent } from "@egjs/flicking";

import moment from "moment-timezone";

/** 배너 영상 기본 videoId — /main/youtube 응답이 없거나 실패하면 사용 */
const DEFAULT_BANNER_VIDEO_ID = "HTRQgFYCXHY";

/** 배너 영상 분할 지점(초, 1:04) — 첫 슬라이드는 처음~여기, 두 번째 슬라이드는 여기~끝 */
const BANNER_VIDEO_SPLIT_SEC = 64;

/** /main/youtube 응답(단일 또는 배열) → 첫 영상 videoId. 형식이 맞지 않으면 undefined */
const selectVideoId = (response: YoutubeVideo | YoutubeVideo[]) =>
  (Array.isArray(response) ? response[0] : response)?.videoId || undefined;

const MainCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flicking, setFlicking] = useState<FlickingCore | null>(null);

  // 응답 대기 중에는 영상 없이 이미지만 — 기본 영상이 재생되다 API 영상으로 바뀌지 않도록 결과가 나온 뒤 한 번만 결정
  const { data: apiVideoId, isPending: isVideoPending } = useQuery({
    queryKey: MAIN_KEYS.youtube,
    queryFn: getYoutube,
    select: selectVideoId,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });
  const bannerVideoId = isVideoPending ? undefined : (apiVideoId ?? DEFAULT_BANNER_VIDEO_ID);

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
          imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Heathcliff/Identities/Haute_Couture%3A%3ALe_Rouge_King_of_Needleworks/10717_gacksung.webp`,
          title: "오트쿠튀르::르루주 바느질의 왕",
          linkPath: "/identity/207",
          linkText: "도감 바로가기",
          emblemUrl: "/assets/profile/logo/7.webp",
          videoId: bannerVideoId,
          videoEnd: BANNER_VIDEO_SPLIT_SEC,
        },
        {
          imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Hong_Lu/Identities/Haute_Couture%3A%3ALe_Noir_3F_Public_Address_Room/10617_gacksung.webp`,
          title: "오트쿠튀르::르누아르 3F 방송실",
          linkPath: "/identity/206",
          linkText: "도감 바로가기",
          emblemUrl: "/assets/profile/logo/6.webp",
          videoId: bannerVideoId,
          videoStart: BANNER_VIDEO_SPLIT_SEC,
        },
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
    // --u는 BannerSection이 정의 (시안 1920px 1px → 배너 폭 기준 길이)
    <div className="relative h-full w-full min-w-0 max-w-full overflow-hidden">
      <Flicking
        onReady={(e: ReadyEvent) => {
          setFlicking(e.currentTarget); // Flicking Core 인스턴스
        }}
        onChanged={(e: ChangedEvent) => setActiveIndex(e.index)}
        className="h-full w-full"
        circular={false}
        autoResize
        duration={500}
        horizontal
        renderOnlyVisible={false}
      >
        {banners.map((banner, index) => (
          <div
            key={index}
            className="h-full w-full min-w-0 max-w-full"
            style={{ width: "100%", flexShrink: 0 }}
          >
            <Banner {...banner} isPriority={index === 0} isActive={index === activeIndex} />
          </div>
        ))}
      </Flicking>

      {/* 네비게이션 도트 — 모바일은 배너 버튼 줄과 겹치지 않게 하단 가까이 */}
      <div className="absolute bottom-[calc(var(--u)*8)] left-1/2 md:bottom-[calc(var(--u)*33)] z-10 flex -translate-x-1/2 items-center gap-[calc(var(--u)*10)]">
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
