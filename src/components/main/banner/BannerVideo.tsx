"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import YouTube, { type YouTubeEvent, type YouTubePlayer } from "react-youtube";
import { cn } from "@/lib/utils";

/** 배너 이미지 노출 후 영상으로 전환되기까지 대기 시간(ms) */
const VIDEO_DELAY_MS = 1000;

/** 구간 반복 — 재생 위치 확인 주기(ms) */
const LOOP_POLL_MS = 250;

/** 구간 끝 이 시간(초) 전에 되감음 — 영상 끝(ENDED)에 닿아 YouTube 종료 화면이 비치지 않게 */
const LOOP_END_MARGIN_SEC = 0.5;

/** 버퍼링이 이 시간(ms) 넘게 이어지면 멈춤으로 보고 이미지 노출 — 구간 되감기(seekTo)의 짧은 버퍼링은 무시 */
const STALL_HIDE_MS = 500;

/** YT.PlayerState.PLAYING */
const PLAYER_STATE_PLAYING = 1;

/** YT.PlayerState.BUFFERING */
const PLAYER_STATE_BUFFERING = 3;

interface BannerVideoProps {
  videoId: string;
  /** 재생 구간 시작(초, 정수) — 없으면 처음부터 */
  start?: number;
  /** 재생 구간 끝(초) — 없으면 영상 끝까지 */
  end?: number;
  /** 현재 보이는 슬라이드 — 아니면 일시정지, 다시 활성화되면 구간 처음부터 재생 */
  isActive: boolean;
}

/**
 * 배너 배경 영상 — 노출 VIDEO_DELAY_MS 후 플레이어를 붙이고, 실제 재생이 시작되면 이미지 위로 페이드 인.
 * 자동재생 정책상 음소거 필수. 자동재생이 막히면 이미지가 그대로 남음.
 * start~end 구간만 반복 재생 — YouTube loop(playlist)는 0초부터 다시 재생하므로 재생 위치를 폴링해 구간 끝에서 start로 되감음.
 * 슬라이드가 비활성이면 일시정지·숨김, 활성화되면 구간 처음부터 재생.
 * 탭을 떠나거나 일시정지되는 동안은 영상을 숨기고(이미지 노출), 탭이 숨겨진 사이 멈추면 즉시 재개. 재생이 시작되면 바로 노출.
 * 오류가 나면 플레이어를 제거하고, 버퍼링으로 STALL_HIDE_MS 넘게 멈추면 재생이 재개될 때까지 숨김 — 어느 경우든 이미지 우선.
 * 사용자가 재생을 조작할 수 없도록 컨트롤·키보드 단축키 비활성화, pointer-events-none(오버레이 클릭·캐러셀 드래그도 통과), 탭 포커스 제외.
 */
const BannerVideo = ({ videoId, start = 0, end, isActive }: BannerVideoProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const isActiveRef = useRef(isActive);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), VIDEO_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => () => clearTimeout(stallTimerRef.current), []);

  const hide = useCallback(() => setIsPlaying(false), []);

  const restartSegment = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(start, true);
    player.playVideo();
  }, [start]);

  // 슬라이드 진입 → 구간 처음부터 재생, 이탈 → 일시정지(숨김은 렌더에서 isActive로 즉시 + onPause의 hide). 플레이어 준비 전이면 handleReady가 isActiveRef로 판단
  useEffect(() => {
    isActiveRef.current = isActive;
    const player = playerRef.current;
    if (!player) return;
    if (isActive) {
      restartSegment();
    } else {
      player.pauseVideo();
    }
  }, [isActive, restartSegment]);

  // 구간 반복 — 보이는 동안만 폴링. end가 없으면 영상 길이(준비 직후 0일 수 있어 매번 조회)
  // 플레이어 조회는 postMessage 비동기라 주기보다 늦을 수 있음 → 이전 확인이 끝나기 전엔 건너뛰고(isChecking), 정리 후 도착한 응답은 무시(isCancelled)
  useEffect(() => {
    if (!isActive || !isPlaying) return;
    let isChecking = false;
    let isCancelled = false;
    const timer = setInterval(async () => {
      const player = playerRef.current;
      if (!player || isChecking) return;
      isChecking = true;
      try {
        const segmentEnd = end ?? (await player.getDuration());
        if (!segmentEnd) return;
        const currentTime = await player.getCurrentTime();
        if (!isCancelled && currentTime >= segmentEnd - LOOP_END_MARGIN_SEC) restartSegment();
      } finally {
        isChecking = false;
      }
    }, LOOP_POLL_MS);
    return () => {
      isCancelled = true;
      clearInterval(timer);
    };
  }, [isActive, isPlaying, end, restartSegment]);

  // 탭이 숨겨진 사이 브라우저가 멈춘 영상은 바로 재개 — 사용자가 보지 않는 동안 컨트롤이 사라지게 함
  const handlePause = () => {
    hide();
    if (document.visibilityState === "hidden" && isActiveRef.current) {
      playerRef.current?.playVideo();
    }
  };

  // 탭을 떠나는 즉시 영상을 숨기고(이미지 노출), 복귀하면 재생 재개 — 일시정지 이벤트가 복귀 후에 도착해도 재생 아이콘이 비치지 않게 먼저 숨김
  useEffect(() => {
    const handleVisibilityChange = async () => {
      const player = playerRef.current;
      if (!player || !isActiveRef.current) return;
      if (document.visibilityState === "hidden") {
        hide();
        return;
      }
      // 이미 재생 중이면 onPlay가 오지 않으므로 바로 다시 노출, 아니면 재생 → onPlay에서 노출
      if ((await player.getPlayerState()) === PLAYER_STATE_PLAYING) {
        setIsPlaying(true);
      } else {
        player.playVideo();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hide]);

  if (!isMounted || hasError) return null;

  // 버퍼링이 길어지면 숨김(이미지), 다른 상태로 바뀌면 타이머 해제 — 재생 재개 시 노출은 onPlay
  const handleStateChange = (e: YouTubeEvent<number>) => {
    clearTimeout(stallTimerRef.current);
    if (e.data === PLAYER_STATE_BUFFERING) {
      stallTimerRef.current = setTimeout(hide, STALL_HIDE_MS);
    }
  };

  // 재생 불가(삭제·비공개·임베드 금지 등) → 플레이어 제거, 이미지만
  const handleError = () => {
    clearTimeout(stallTimerRef.current);
    playerRef.current = null;
    hide();
    setHasError(true);
  };

  const handlePlay = () => {
    // 비활성 슬라이드는 autoplay로 재생이 시작돼도 멈춤
    if (!isActiveRef.current) {
      playerRef.current?.pauseVideo();
      return;
    }
    setIsPlaying(true);
  };

  const handleReady = (e: YouTubeEvent) => {
    playerRef.current = e.target;
    // 키보드(Tab)로 플레이어에 포커스해 조작하지 못하게 탭 순서에서 제외
    e.target.getIframe().tabIndex = -1;
    e.target.mute();
    if (isActiveRef.current) e.target.playVideo();
    else e.target.pauseVideo();
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 [container-type:size]",
        isPlaying && isActive ? "opacity-100" : "opacity-0"
      )}
      aria-hidden="true"
    >
      {/*
        16:9 영상을 배너 박스에 object-cover처럼 채움 — 박스보다 작지 않은 16:9 크기로 가운데 정렬 후 넘치는 부분은 잘림.
        박스와 딱 맞는 축은 소수 px 경계에서 1px 틈이 생겨 뒤 이미지가 비치므로 사방 4px 더 키움(높이 +8px, 너비 +8px×16/9 — 16:9 유지해 레터박스 방지)
      */}
      <YouTube
        videoId={videoId}
        className="absolute left-1/2 top-1/2 h-[calc(max(100cqh,100cqw*9/16)+8px)] w-[calc(max(100cqw,100cqh*16/9)+128px/9)] -translate-x-1/2 -translate-y-1/2"
        iframeClassName="h-full w-full"
        onReady={handleReady}
        onPlay={handlePlay}
        onPause={handlePause}
        onStateChange={handleStateChange}
        onError={handleError}
        // 폴링이 놓친 경우(탭 숨김 중 타이머 지연 등) 영상 끝에 닿으면 구간 처음으로
        onEnd={restartSegment}
        opts={{
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            // 첫 재생 위치 — 이후 구간 반복은 폴링으로 seekTo
            start,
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
