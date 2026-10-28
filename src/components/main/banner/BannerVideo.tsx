"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import YouTube, { type YouTubeEvent, type YouTubePlayer } from "react-youtube";
import { cn } from "@/lib/utils";

/** 배너 이미지 노출 후 영상으로 전환되기까지 대기 시간(ms) */
const VIDEO_DELAY_MS = 1000;

/** 일시정지 후 재개 시 YouTube 컨트롤 오버레이가 사라질 때까지(실측 약 3~4초) 영상을 숨기는 시간(ms) */
const RESUME_REVEAL_DELAY_MS = 4500;

/** YT.PlayerState.PLAYING */
const PLAYER_STATE_PLAYING = 1;

interface BannerVideoProps {
  videoId: string;
}

/**
 * 배너 배경 영상 — 노출 VIDEO_DELAY_MS 후 플레이어를 붙이고, 실제 재생이 시작되면 이미지 위로 페이드 인.
 * 자동재생 정책상 음소거 필수. 자동재생이 막히면 이미지가 그대로 남음.
 * 다른 탭에 다녀오면 영상이 일시정지됐다 재개되며 YouTube 재생·이전·다음 아이콘이 몇 초간 노출되므로,
 * 탭을 떠나거나 일시정지되는 동안은 영상을 숨기고(이미지 노출), 탭이 숨겨진 사이 멈추면 즉시 재개해 컨트롤이 보이기 전에 사라지게 함.
 * 복귀 후 재개된 영상은 아이콘이 사라진 뒤 노출.
 * 사용자가 재생을 조작할 수 없도록 컨트롤·키보드 단축키 비활성화, pointer-events-none(오버레이 클릭·캐러셀 드래그도 통과), 탭 포커스 제외.
 */
const BannerVideo = ({ videoId }: BannerVideoProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const hasPlayedRef = useRef(false);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), VIDEO_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const clearRevealTimer = useCallback(() => {
    clearTimeout(revealTimerRef.current);
    revealTimerRef.current = undefined;
  }, []);

  const hide = useCallback(() => {
    clearRevealTimer();
    setIsPlaying(false);
  }, [clearRevealTimer]);

  // 탭이 숨겨진 사이 브라우저가 멈춘 영상은 바로 재개 — 사용자가 보지 않는 동안 컨트롤이 사라지게 함
  const handlePause = () => {
    hide();
    if (document.visibilityState === "hidden") playerRef.current?.playVideo();
  };

  // 탭을 떠나는 즉시 영상을 숨기고(이미지 노출), 복귀하면 재생 재개 — 일시정지 이벤트가 복귀 후에 도착해도 재생 아이콘이 비치지 않게 먼저 숨김
  useEffect(() => {
    const handleVisibilityChange = async () => {
      const player = playerRef.current;
      if (!player) return;
      if (document.visibilityState === "hidden") {
        hide();
        return;
      }
      // 이미 재생 중이면 onPlay가 오지 않으므로 바로 다시 노출(숨겨진 사이 재개돼 노출 대기 중이면 그 타이머에 맡김), 아니면 재생 → onPlay에서 노출
      if ((await player.getPlayerState()) === PLAYER_STATE_PLAYING) {
        if (!revealTimerRef.current) setIsPlaying(true);
      } else {
        player.playVideo();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearRevealTimer();
    };
  }, [hide, clearRevealTimer]);

  if (!isMounted) return null;

  // 최초 재생은 바로 노출. 일시정지 후 재개는 YouTube가 재생/이전/다음 컨트롤을 잠깐 띄우므로 사라질 때까지 숨겨 둠
  const handlePlay = () => {
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      setIsPlaying(true);
      return;
    }
    clearRevealTimer();
    revealTimerRef.current = setTimeout(() => {
      revealTimerRef.current = undefined;
      setIsPlaying(true);
    }, RESUME_REVEAL_DELAY_MS);
  };

  const handleReady = (e: YouTubeEvent) => {
    playerRef.current = e.target;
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
        onPlay={handlePlay}
        onPause={handlePause}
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
