"use client";

import Flicking from "@egjs/react-flicking";
import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Banner, { type BannerData } from "./Banner";
import BannerPageNav from "./BannerPageNav";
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

/** 슬라이드 이동이 끝난 뒤 영상 재생까지 대기(ms) — 그동안 이미지 노출 */
const VIDEO_AFTER_SLIDE_DELAY_MS = 500;

/** /main/youtube 응답(단일 또는 배열) → 첫 영상 videoId. 형식이 맞지 않으면 undefined */
const selectVideoId = (response: YoutubeVideo | YoutubeVideo[]) =>
  (Array.isArray(response) ? response[0] : response)?.videoId || undefined;

const MainCarousel = () => {
  /** 영상 재생 슬라이드 — 이동 시작 시 null(이미지), 이동 종료(changed) + VIDEO_AFTER_SLIDE_DELAY_MS 후 지정 */
  const [videoIndex, setVideoIndex] = useState<number | null>(0);
  const videoTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const [flicking, setFlicking] = useState<FlickingCore | null>(null);

  useEffect(() => () => clearTimeout(videoTimerRef.current), []);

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
