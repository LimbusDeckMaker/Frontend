"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Banner, { type BannerData } from "./Banner";
import BannerPageNav from "./BannerPageNav";
import { getYoutube } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import { buildBannerVideoSegments } from "@/lib/bannerVideo";
import type { YoutubeVideo } from "@/interfaces/main";
import "@egjs/react-flicking/dist/flicking.css";
import type FlickingCore from "@egjs/flicking";
import type { ReadyEvent, ChangedEvent } from "@egjs/flicking";

import moment from "moment-timezone";

/** 슬라이드 이동이 끝난 뒤 영상 재생까지 대기(ms) — 그동안 이미지 노출 */
const VIDEO_AFTER_SLIDE_DELAY_MS = 500;

/**
 * 메인 배너 목록 (`/data:main-banner` 커맨드가 갱신). 인격만 — E.G.O는 배너에 넣지 않음.
 * 영상 구간은 여기 두지 않음 — /main/youtube의 videoTime으로 배너 순서대로 자동 배정.
 */
const MAIN_BANNERS: BannerData[] = [
   {
    imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Don_Quixote/Identities/Wedge_Office_Fixer/10316_gacksung.webp`,
    title: "쐐기 사무소 해결사 돈키호테",
    linkPath: "/identity/209",
    linkText: "도감 바로가기",
    emblemUrl: "/assets/profile/logo/3.webp",
  },
  {
    imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Sinclair/Identities/Wedge_Office_Fixer/11017_gacksung.webp`,
    title: "쐐기 사무소 해결사 싱클레어",
    linkPath: "/identity/208",
    linkText: "도감 바로가기",
    emblemUrl: "/assets/profile/logo/10.webp",
  },
  {
    imageUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/Outis/Identities/Wedge_Office_Rep/11116_gacksung.webp`,
    title: "쐐기 사무소 대표 오티스",
    linkPath: "/identity/210",
    linkText: "도감 바로가기",
    emblemUrl: "/assets/profile/logo/11.webp",
  },
];

const APRIL_FOOL_BANNERS: BannerData[] = [
  {
    imageUrl: "/assets/event/배길수말.webp",
    title: "길잡이 베르길리우스 추가?",
    linkPath: "/aprilFool",
    linkText: "??? 확인하기",
  },
];

/** /main/youtube 응답 → MAIN_BANNERS index별 영상 구간 */
const selectVideoSegments = (response: YoutubeVideo | YoutubeVideo[]) =>
  buildBannerVideoSegments(response, MAIN_BANNERS.length);

const MainCarousel = () => {
  /** 영상 재생 슬라이드 — 이동 시작 시 null(이미지), 이동 종료(changed) + VIDEO_AFTER_SLIDE_DELAY_MS 후 지정 */
  const [videoIndex, setVideoIndex] = useState<number | null>(0);
  const videoTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const [flicking, setFlicking] = useState<FlickingCore | null>(null);

  useEffect(() => () => clearTimeout(videoTimerRef.current), []);

  // 응답 전·실패 시에는 영상 없이 이미지만
  const { data: videoSegments } = useQuery({
    queryKey: MAIN_KEYS.youtube,
    queryFn: getYoutube,
    select: selectVideoSegments,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";
  const banners: BannerData[] = aprilFool
    ? APRIL_FOOL_BANNERS
    : MAIN_BANNERS.map((banner, i) => ({ ...banner, ...videoSegments?.[i] }));

  const handleWillChange = () => {
    clearTimeout(videoTimerRef.current);
    setVideoIndex(null);
  };

  const handleChanged = (e: ChangedEvent) => {
    clearTimeout(videoTimerRef.current);
    videoTimerRef.current = setTimeout(
      () => setVideoIndex(e.index),
      VIDEO_AFTER_SLIDE_DELAY_MS
    );
  };

  // 클릭 1번 = 1칸 — 이동 중(애니메이션·드래그) 클릭은 무시해 연타로 건너뛰지 않음
  const moveBy = useCallback(
    (direction: -1 | 1) => {
      if (!flicking || flicking.animating || flicking.holding) return;
      const move = direction < 0 ? flicking.prev() : flicking.next();
      void move.catch((err: unknown) => console.error("Banner move error:", err));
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
        onWillChange={handleWillChange}
        onChanged={handleChanged}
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
            <Banner
              {...banner}
              isPriority={index === 0}
              isActive={index === videoIndex}
              // 배너 1장이면 페이지 표시 없음
              pageNav={
                banners.length > 1 && (
                  <BannerPageNav
                    index={index}
                    total={banners.length}
                    onPrev={() => moveBy(-1)}
                    onNext={() => moveBy(1)}
                  />
                )
              }
            />
          </div>
        ))}
      </Flicking>
    </div>
  );
};

export default MainCarousel;
