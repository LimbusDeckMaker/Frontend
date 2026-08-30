"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { DrawResultItem } from "@/api/extractionApi";
import { EXTRACTION_ASSET_BASE } from "@/constants/extractionAssets";
import sinners from "@/constants/sinners.json";
import type { ExtractionControls } from "@/hooks/useExtractionSequence";

/** 추출 결과 타입/등급에 맞는 카드 이미지 경로 */
const getCardImagePath = (result?: DrawResultItem): string => {
  if (result?.type === "ego")
    return `${EXTRACTION_ASSET_BASE}/card/identity_3.png`;
  if (result?.type === "identity") {
    return `${EXTRACTION_ASSET_BASE}/card/identity_${result.grade}.png`;
  }
  return `${EXTRACTION_ASSET_BASE}/card/identity_1.png`;
};

/** 뒷면 테두리 그라디언트 — 등급별 주 색상 (2: 다크 레드, 3: 골드) */
const CARD_GRADIENTS: Record<string, string> = {
  "1": "linear-gradient(135deg, #6F4329 75%, #4C311A 90%, #6B4A36 100%)",
  "2": "linear-gradient(135deg, #682828 75%, #3D1414 90%, #8B3D3D 100%)",
  "3": "linear-gradient(135deg, #8C6B1F 75%, #4C3410 90%, #D89818 100%)",
};

/** 뒷면 테두리 그라디언트 결정 — ego는 identity_3 자산을 공유하므로 grade 3과 동일 색상 */
const getCardGradient = (result?: DrawResultItem): string => {
  if (result?.type === "ego") return CARD_GRADIENTS["3"];
  return CARD_GRADIENTS[result?.grade ?? "1"] ?? CARD_GRADIENTS["1"];
};

/** flip 시 노출할 API 추출 결과 이미지 (미도착 시 앞면과 동일 이미지로 대체) */
const getFlipImagePath = (result?: DrawResultItem): string =>
  result?.image ?? getCardImagePath(result);

/** flip 뒷면 좌측 상단 등급 배지 — identity는 숫자, ego는 ZAYIN/TETH/HE/WAW/ALEPH 문자열 */
const getGradeBadgePath = (result?: DrawResultItem): string | undefined => {
  if (result?.type === "identity" || result?.type === "ego") {
    return `/assets/common/${result.grade}.webp`;
  }
  return undefined;
};

/** 우측 상단 서클에 표시할 죄인 로고 이미지 — sinners.json 순번(1-base)에 대응하는 로고 사용 */
const getSinnerImagePath = (result?: DrawResultItem): string | undefined => {
  if (!result?.sinnerName) return undefined;
  const sinnerIndex = sinners.findIndex((s) => s.name === result.sinnerName);
  return sinnerIndex === -1
    ? undefined
    : `/assets/profile/logo/${sinnerIndex + 1}.webp`;
};

// 카드 연출 타이밍
const CARD_STAGGER = 0.2; // 카드당 등장 간격
const POP_DURATION = 0.2; // pop in 시간
const MOBILE_ROWS = [2, 3, 3, 2]; // 10장일 때 모바일 행별 카드 수 (합계 10)

// 제자리 pop in (scale)
const CARD_VARIANTS: Variants = {
  hidden: { scale: 0.3, opacity: 0 },
  visible: (i: number) => ({
    scale: 1,
    opacity: 1,
    transition: {
      duration: POP_DURATION,
      delay: i * CARD_STAGGER,
      ease: "backOut",
    },
  }),
};

// 흰색 카드 오버레이 — pop 직후 페이드아웃하며 실제 이미지 노출
const FLASH_DELAY_OFFSET = POP_DURATION + 0.15;
const FLASH_DURATION = 0.25;
const CARD_FLASH_VARIANTS: Variants = {
  hidden: { opacity: 1 },
  visible: (i: number) => ({
    opacity: 0,
    transition: {
      duration: FLASH_DURATION,
      delay: i * CARD_STAGGER + FLASH_DELAY_OFFSET,
      ease: "easeOut",
    },
  }),
};

// 카드 flip — 클릭(개별) 또는 SKIP(전체) 시 뒤집혀 API 결과 이미지 노출
const FLIP_DURATION = 0.3;
const CARD_FLIP_VARIANTS: Variants = {
  hidden: { rotateY: 0 },
  visible: {
    rotateY: 180,
    transition: { duration: FLIP_DURATION, ease: "easeInOut" },
  },
};

interface ResultCardProps {
  /** 전체 순번 (stagger delay 계산용) */
  index: number;
  /** 카드 앞면 이미지 경로 (등급별 로컬 에셋) */
  imageSrc: string;
  /** 카드 뒷면 이미지 경로 (API 추출 결과 이미지) */
  flipImageSrc: string;
  /** 뒷면 좌측 상단 등급 배지 이미지 경로 */
  gradeBadgeSrc?: string;
  /** 뒷면 우측 하단에 표시할 결과 이름 */
  name?: string;
  /** 우측 상단 서클 중앙에 표시할 죄인 프로필 이미지 경로 */
  sinnerImageSrc?: string;
  /** 뒷면 테두리 그라디언트 (등급별 색상) */
  gradient: string;
  /** flip 여부 */
  isFlipped: boolean;
  /** ego 타입 여부 — true면 앞면에 노란 섀도(hover 시 더 진해짐), 뒷면 등급 배지 20px */
  isEgo: boolean;
  /** identity grade 3 여부 — true면 flip 전 hover 시 노란 섀도 표시 */
  isGrade3: boolean;
  /** 카드 클릭 시 실행 (개별 flip) */
  onFlip: () => void;
  /** 반응형 카드 크기 클래스 */
  sizeClass: string;
  /** 흰색 카드 후광(glow) 클래스 */
  glowClass: string;
}

/** 결과 카드 1장 — 흰색 카드(후광) → 실제 이미지 전환, 클릭 시 flip으로 API 결과 이미지 노출 */
const ResultCard = ({
  index,
  imageSrc,
  flipImageSrc,
  gradeBadgeSrc,
  name,
  sinnerImageSrc,
  gradient,
  isFlipped,
  isEgo,
  isGrade3,
  onFlip,
  sizeClass,
  glowClass,
}: ResultCardProps) => (
  <motion.div
    custom={index}
    variants={CARD_VARIANTS}
    className={`pointer-events-auto relative cursor-pointer ${sizeClass}`}
    style={{ perspective: 1000 }}
    onClick={(e) => {
      e.stopPropagation();
      onFlip();
    }}
  >
    <motion.div
      animate={isFlipped ? "visible" : "hidden"}
      variants={CARD_FLIP_VARIANTS}
      className="relative [transform-style:preserve-3d]"
    >
      {/* 앞면 — ego는 노란 섀도(hover 시 색상만 진해짐), identity grade3은 hover 시에만 노란 섀도 */}
      <div
        className={`relative [backface-visibility:hidden] ${
          isEgo
            ? "shadow-[0_0_30px_5px_rgba(255,229,30,0.7)] transition-shadow duration-200 hover:shadow-[0_0_30px_5px_rgba(255,229,30,1)]"
            : isGrade3
              ? "transition-shadow duration-200 hover:shadow-[0_0_30px_5px_rgba(255,229,30,0.7)]"
              : ""
        }`}
      >
        <Image
          src={imageSrc}
          alt="추출 결과"
          width={174}
          height={268}
          className="h-auto w-full select-none"
        />
      </div>

      {/* 뒷면 — API 추출 결과 이미지, 10px 그라디언트 테두리 */}
      <div
        className="absolute inset-0 p-[5px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
        style={{
          background: gradient,
        }}
      >
        <div className="relative h-full w-full overflow-hidden [container-type:inline-size]">
          <Image
            src={flipImageSrc}
            alt="추출 결과 상세"
            fill
            sizes="200px"
            className="select-none object-cover"
          />
          {gradeBadgeSrc && (
            <div
              className={`absolute left-1 top-1 z-10 ${isEgo ? "h-[11.25%]" : "h-[13.5%]"}`}
            >
              <Image
                src={gradeBadgeSrc}
                alt="등급"
                width={40}
                height={40}
                className="h-full w-auto select-none"
              />
            </div>
          )}

          {name && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/5 bg-gradient-to-t from-black via-black/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-1 pb-1">
                <span className="font-pretendard-bold block break-keep text-right text-[15cqw] leading-tight text-amber-400">
                  {name}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 우측 상단 꼭짓점 장식 서클 — 카드 모서리에 걸치도록 배치, 카드 크기에 따라 동적 스케일 */}
        <div className="pointer-events-none absolute right-0 top-0 z-10 aspect-square w-[29%] -translate-y-1/3 translate-x-1/3">
          <svg viewBox="0 0 50 50" className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id={`corner-circle-gradient-${index}`}>
                <stop offset="65%" stopColor="#2A1E17" />
                <stop offset="91%" stopColor="#6B4A36" />
                <stop offset="100%" stopColor="#4C311A" />
              </radialGradient>
            </defs>
            <circle
              cx="25"
              cy="25"
              r="25"
              fill={`url(#corner-circle-gradient-${index})`}
            />
          </svg>
          {sinnerImageSrc && (
            <div className="absolute inset-[15%] overflow-hidden rounded-full">
              <Image
                src={sinnerImageSrc}
                alt="죄인"
                fill
                sizes="100px"
                className="select-none object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>

    {/* 흰색 카드 오버레이 — 원래 등장 연출 타이밍을 그대로 상속 (flip 상태와 무관) */}
    <motion.div
      custom={index}
      variants={CARD_FLASH_VARIANTS}
      className={`pointer-events-none absolute inset-0 bg-white ring-2 ring-white ${glowClass}`}
    />
  </motion.div>
);

interface ResultCardsProps {
  cardsControls: ExtractionControls;
  /** 결과 카드 수 (1 또는 10) */
  count: number;
  /** API 추출 결과 (카드별 이미지 결정용) */
  results: DrawResultItem[];
  /** flip된 카드 인덱스 집합 */
  flippedIndices: Set<number>;
  /** 카드 클릭 시 실행 (개별 flip) */
  onCardFlip: (index: number) => void;
  /** 카드 노출 0.2초 전 실행 */
  onCardAppear: () => void;
}

// 카드 노출 몇 초 전에 사운드를 재생할지
const EXPOSURE_LEAD = 0.2;

/** 최종 결과 카드 — 1장이면 중앙 단일, 10장이면 데스크탑 2×5 / 모바일 2·3·3·2 */
export const ResultCards = ({
  cardsControls,
  count,
  results,
  flippedIndices,
  onCardFlip,
  onCardAppear,
}: ResultCardsProps) => {
  const isSingle = count === 1;
  const mobileRows = isSingle ? [1] : MOBILE_ROWS;
  const exposureTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  // SKIP 등 "visible"이 중복 트리거돼도 이미 예약된 노출 사운드를 재예약하지 않도록 방지
  const hasScheduledExposureRef = useRef(false);

  const clearExposureTimeouts = () => {
    exposureTimeoutsRef.current.forEach(clearTimeout);
    exposureTimeoutsRef.current = [];
  };

  // 카드별 노출 시각(index * CARD_STAGGER)보다 0.2초 앞서 사운드 예약
  const scheduleExposureSounds = () => {
    clearExposureTimeouts();
    exposureTimeoutsRef.current = Array.from({ length: count }, (_, i) =>
      setTimeout(
        onCardAppear,
        Math.max(0, i * CARD_STAGGER - EXPOSURE_LEAD) * 1000
      )
    );
  };

  useEffect(() => clearExposureTimeouts, []);

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center"
      initial="hidden"
      onAnimationStart={(definition) => {
        if (definition === "visible") {
          if (hasScheduledExposureRef.current) return;
          hasScheduledExposureRef.current = true;
          scheduleExposureSounds();
        } else {
          hasScheduledExposureRef.current = false;
          clearExposureTimeouts();
        }
      }}
      animate={cardsControls}
    >
      {/* 모바일 */}
      <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-3 md:hidden">
        {mobileRows.map((rowCount, rowIdx) => {
          const startIdx = mobileRows
            .slice(0, rowIdx)
            .reduce((a, b) => a + b, 0);
          return (
            <div key={rowIdx} className="flex justify-center gap-5">
              {Array.from({ length: rowCount }).map((_, i) => (
                <ResultCard
                  key={i}
                  index={startIdx + i}
                  imageSrc={getCardImagePath(results[startIdx + i])}
                  flipImageSrc={getFlipImagePath(results[startIdx + i])}
                  gradeBadgeSrc={getGradeBadgePath(results[startIdx + i])}
                  name={results[startIdx + i]?.name}
                  sinnerImageSrc={getSinnerImagePath(results[startIdx + i])}
                  gradient={getCardGradient(results[startIdx + i])}
                  isFlipped={flippedIndices.has(startIdx + i)}
                  isEgo={results[startIdx + i]?.type === "ego"}
                  isGrade3={
                    results[startIdx + i]?.type === "identity" &&
                    results[startIdx + i]?.grade === "3"
                  }
                  onFlip={() => onCardFlip(startIdx + i)}
                  sizeClass={
                    isSingle
                      ? "w-[40vw] max-w-[180px]"
                      : "w-[24vw] max-w-[110px]"
                  }
                  glowClass="shadow-[0_0_18px_6px_rgba(255,255,255,0.85)]"
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* 데스크탑 */}
      <div
        className={
          isSingle
            ? "hidden h-full w-full items-center justify-center md:flex"
            : "hidden h-full w-full place-items-center gap-3 px-8 py-6 md:grid md:grid-cols-5 md:grid-rows-2"
        }
      >
        {Array.from({ length: count }).map((_, i) => (
          <ResultCard
            key={i}
            index={i}
            imageSrc={getCardImagePath(results[i])}
            flipImageSrc={getFlipImagePath(results[i])}
            gradeBadgeSrc={getGradeBadgePath(results[i])}
            name={results[i]?.name}
            sinnerImageSrc={getSinnerImagePath(results[i])}
            gradient={getCardGradient(results[i])}
            isFlipped={flippedIndices.has(i)}
            isEgo={results[i]?.type === "ego"}
            isGrade3={
              results[i]?.type === "identity" && results[i]?.grade === "3"
            }
            onFlip={() => onCardFlip(i)}
            sizeClass={
              isSingle ? "w-[16vw] max-w-[220px]" : "w-[12vw] max-w-[150px]"
            }
            glowClass={
              isSingle
                ? "shadow-[0_0_28px_9px_rgba(255,255,255,0.85)]"
                : "shadow-[0_0_22px_7px_rgba(255,255,255,0.85)]"
            }
          />
        ))}
      </div>
    </motion.div>
  );
};
