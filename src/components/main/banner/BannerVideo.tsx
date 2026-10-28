"use client";

import { useEffect, useState } from "react";
import YouTube, { type YouTubeEvent } from "react-youtube";
import { cn } from "@/lib/utils";

/** 배너 이미지 노출 후 영상으로 전환되기까지 대기 시간(ms) */
const VIDEO_DELAY_MS = 1000;

interface BannerVideoProps {
  videoId: string;
}

/**
 * 배너 배경 영상 — 노출 VIDEO_DELAY_MS 후 플레이어를 붙이고, 실제 재생이 시작되면 이미지 위로 페이드 인.
 * 자동재생 정책상 음소거 필수. 자동재생이 막히면 이미지가 그대로 남음.
 * 사용자가 재생을 조작할 수 없도록 컨트롤·키보드 단축키 비활성화, pointer-events-none(오버레이 클릭·캐러셀 드래그도 통과), 탭 포커스 제외.
 */
const BannerVideo = ({ videoId }: BannerVideoProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), VIDEO_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!isMounted) return null;

  const handleReady = (e: YouTubeEvent) => {
    // 키보드(Tab)로 플레이어에 포커스해 조작하지 못하게 탭 순서에서 제외
    e.target.getIframe().tabIndex = -1;
    e.target.mute();
    e.target.playVideo();
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 [container-type:size]",
        isPlaying ? "opacity-100" : "opacity-0"
      )}
      aria-hidden="true"
    >
      {/* 16:9 영상을 배너 박스에 object-cover처럼 채움 — 박스보다 작지 않은 16:9 크기로 가운데 정렬 후 넘치는 부분은 잘림 */}
      <YouTube
        videoId={videoId}
        className="absolute left-1/2 top-1/2 h-[max(100cqh,calc(100cqw*9/16))] w-[max(100cqw,calc(100cqh*16/9))] -translate-x-1/2 -translate-y-1/2"
        iframeClassName="h-full w-full"
        onReady={handleReady}
        onPlay={() => setIsPlaying(true)}
        opts={{
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            loop: 1,
            // loop는 playlist에 같은 영상이 있어야 동작
            playlist: videoId,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
          },
        }}
      />
    </div>
  );
};

export default BannerVideo;
