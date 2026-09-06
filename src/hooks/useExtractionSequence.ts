"use client";

import { useAnimation } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import {
  EXTRACTION_CHAIN_SOUND,
  EXTRACTION_EXPOSURE_SOUND,
  EXTRACTION_FLIP_SOUND,
  EXTRACTION_OPEN_SOUND,
} from "@/constants/extractionAssets";

/** `useAnimation()` 반환 타입 (framer 버전 무관) */
export type ExtractionControls = ReturnType<typeof useAnimation>;

/** 이빨 닫힘 상태(scaleY) 초기값 */
export const TOOTH_INITIAL_SCALE = 1.8;

/**
 * 추출 스테이지 클릭 연출 시퀀스.
 * 모든 애니메이션 컨트롤과 재생 함수(`play`)를 소유한다.
 */
export const useExtractionSequence = () => {
  const stageControls = useAnimation();
  const upControls = useAnimation();
  const downControls = useAnimation();
  const bgControls = useAnimation();
  const oldBgControls = useAnimation();
  const newBgControls = useAnimation();
  const wallControls = useAnimation();
  const whiteControls = useAnimation();
  const cardsControls = useAnimation();
  const playedRef = useRef(false);
  const openSoundRef = useRef<HTMLAudioElement | null>(null);
  const chainSoundRef = useRef<HTMLAudioElement | null>(null);
  const flipSoundRef = useRef<HTMLAudioElement | null>(null);
  const [hasExtracted, setHasExtracted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [flippedIndices, setFlippedIndices] = useState<Set<number>>(new Set());

  const playSound = (
    ref: React.MutableRefObject<HTMLAudioElement | null>,
    src: string,
    onEnded?: () => void
  ) => {
    if (!ref.current) ref.current = new Audio(src);
    ref.current.currentTime = 0;
    ref.current.volume = 1;
    if (onEnded) ref.current.addEventListener("ended", onEnded, { once: true });
    void ref.current.play().catch(() => {});
  };

  // 재생 종료 leadSeconds 전에 콜백 실행 (currentTime을 rAF로 감시)
  const playSoundWithLeadCallback = (
    ref: React.MutableRefObject<HTMLAudioElement | null>,
    src: string,
    leadSeconds: number,
    onNearEnd: () => void
  ) => {
    playSound(ref, src);
    const audio = ref.current;
    if (!audio) return;
    let fired = false;
    const watch = () => {
      if (audio.paused || audio.ended) return;
      if (
        !fired &&
        audio.duration > 0 &&
        audio.currentTime >= audio.duration - leadSeconds
      ) {
        fired = true;
        onNearEnd();
        return;
      }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  };

  // 재생 내내 볼륨을 1→0으로 선형 감소시켜 점점 소리가 줄어들며 끝나도록 재생
  const playSoundWithFadeOut = (
    ref: React.MutableRefObject<HTMLAudioElement | null>,
    src: string
  ) => {
    playSound(ref, src);
    const audio = ref.current;
    if (!audio) return;
    const fade = () => {
      if (audio.paused || audio.ended) return;
      if (audio.duration > 0) {
        audio.volume = Math.max(
          0,
          Math.min(1, 1 - audio.currentTime / audio.duration)
        );
      }
      requestAnimationFrame(fade);
    };
    requestAnimationFrame(fade);
  };

  const play = useCallback(async () => {
    if (playedRef.current) return;
    playedRef.current = true;
    setIsPlaying(true);

    const isMobile = window.matchMedia("(max-width: 767px)").matches;

    // 데스크탑: 이빨이 닫힘(scaleY 1.7)에서 열림(1)으로 축소 후 이동.
    // 모바일: 축소 모션 생략 — 덜컹(흔들림) 후 이동만.
    if (!isMobile) {
      await Promise.all([
        upControls.start({
          scaleY: 1,
          transition: { duration: 0.5, ease: "easeOut" },
        }),
        downControls.start({
          scaleY: 1,
          transition: { duration: 0.5, ease: "easeOut" },
        }),
      ]);
    }

    playSoundWithLeadCallback(openSoundRef, EXTRACTION_OPEN_SOUND, 0.4, () =>
      playSoundWithFadeOut(chainSoundRef, EXTRACTION_CHAIN_SOUND)
    );
    await stageControls.start({
      x: [0, -10, 10, -8, 8, -4, 4, 0],
      y: [0, -4, 4, -3, 3, -2, 2, 0],
      transition: { duration: 0.4, ease: "linear" },
    });

    const whiteInPromise = whiteControls.start({
      opacity: 1,
      transition: { duration: 1.3, ease: "easeInOut" },
    });

    await Promise.all([
      upControls.start({
        y: "-100vh",
        transition: { duration: 0.6, ease: "easeIn" },
      }),
      downControls.start({
        y: "100vh",
        transition: { duration: 0.6, ease: "easeIn" },
      }),
    ]);

    await stageControls.start({
      x: [0, -12, 12, -8, 8, 0],
      y: [0, -5, 5, -3, 3, 0],
      transition: { duration: 0.35, ease: "linear" },
    });

    await Promise.all([
      stageControls.start({
        x: [0, -16, 16, -12, 12, -6, 6, 0],
        y: [0, -7, 7, -4, 4, -2, 2, 0],
        transition: { duration: 0.6, ease: "linear" },
      }),
      bgControls.start({
        scale: 1.5,
        transition: { duration: 0.6, ease: "easeOut" },
      }),
    ]);

    await whiteInPromise;

    await Promise.all([
      oldBgControls.start({
        opacity: 0,
        transition: { duration: 0.01 },
      }),
      newBgControls.start({
        opacity: 1,
        transition: { duration: 0.01 },
      }),
      wallControls.start({
        opacity: 0,
        transition: { duration: 0.01 },
      }),
      bgControls.start({
        scale: 1,
        transition: { duration: 0.01 },
      }),
    ]);

    await whiteControls.start({
      opacity: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    });

    // 최종화면 진입 즉시 추출 버튼 노출, 카드는 하나씩 제자리 pop in (0.2s 간격)
    setHasExtracted(true);
    await cardsControls.start("visible");
    setIsPlaying(false);
  }, [
    stageControls,
    upControls,
    downControls,
    bgControls,
    oldBgControls,
    newBgControls,
    wallControls,
    whiteControls,
    cardsControls,
  ]);

  // 연출을 추출전(초기) 상태로 즉시 되돌림
  const resetToIdle = useCallback(() => {
    playedRef.current = false;
    setHasExtracted(false);
    setFlippedIndices(new Set());

    [openSoundRef, chainSoundRef, flipSoundRef].forEach((ref) => {
      ref.current?.pause();
      if (ref.current) {
        ref.current.currentTime = 0;
        ref.current.volume = 1;
      }
    });

    stageControls.set({ x: 0, y: 0 });
    upControls.set({ scaleY: TOOTH_INITIAL_SCALE, y: 0 });
    downControls.set({ scaleY: TOOTH_INITIAL_SCALE, y: 0 });
    bgControls.set({ scale: 1 });
    oldBgControls.set({ opacity: 1 });
    newBgControls.set({ opacity: 0 });
    wallControls.set({ opacity: 1 });
    whiteControls.set({ opacity: 0 });
    cardsControls.start("hidden", { duration: 0 });
  }, [
    stageControls,
    upControls,
    downControls,
    bgControls,
    oldBgControls,
    newBgControls,
    wallControls,
    whiteControls,
    cardsControls,
  ]);

  // 결과 화면에서 재추출: 연출을 처음 상태로 되돌린 뒤 다시 재생
  const replay = useCallback(async () => {
    resetToIdle();
    await play();
  }, [resetToIdle, play]);

  // 결과 카드 등장(pop in) 시 사운드 재생
  // 카드마다 독립 재생되도록 매번 새 Audio 인스턴스 사용 (스태거로 겹쳐도 서로 끊기지 않음)
  const playCardExposureSound = useCallback(() => {
    void new Audio(EXTRACTION_EXPOSURE_SOUND).play().catch(() => {});
  }, []);

  // 카드 1장 클릭 시 개별 flip
  const flipCard = useCallback((index: number) => {
    setFlippedIndices((prev) => {
      if (prev.has(index)) return prev;
      playSound(flipSoundRef, EXTRACTION_FLIP_SOUND);
      return new Set(prev).add(index);
    });
  }, []);

  // SKIP: 등장 스태거를 즉시 완료시키고 전체 카드를 한 번에 flip
  const flipAllCards = useCallback(
    (count: number) => {
      cardsControls.start("visible", { duration: 0 });
      playSound(flipSoundRef, EXTRACTION_FLIP_SOUND);
      setFlippedIndices(new Set(Array.from({ length: count }, (_, i) => i)));
      // play()가 기다리던 카드 등장 애니메이션을 가로챘으므로 재생 상태를 직접 해제
      setIsPlaying(false);
    },
    [cardsControls]
  );

  return {
    play,
    replay,
    resetToIdle,
    flipCard,
    flipAllCards,
    playCardExposureSound,
    flippedIndices,
    hasExtracted,
    isPlaying,
    stageControls,
    upControls,
    downControls,
    bgControls,
    oldBgControls,
    newBgControls,
    wallControls,
    whiteControls,
    cardsControls,
  };
};

export type ExtractionSequence = ReturnType<typeof useExtractionSequence>;
