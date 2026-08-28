"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import type { DrawResultItem } from "@/api/extractionApi";
import { EXTRACTION_ASSET_BASE } from "@/constants/extractionAssets";
import type { ExtractionControls } from "@/hooks/useExtractionSequence";

/** 추출 결과 타입/등급에 맞는 카드 이미지 경로 */
const getCardImagePath = (result?: DrawResultItem): string => {
  if (result?.type === "ego") return `${EXTRACTION_ASSET_BASE}/card/identity_3.png`;
  if (result?.type === "identity") {
    return `${EXTRACTION_ASSET_BASE}/card/identity_${result.grade}.png`;
  }
  return `${EXTRACTION_ASSET_BASE}/card/identity_1.png`;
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
    transition: { duration: POP_DURATION, delay: i * CARD_STAGGER, ease: "backOut" },
  }),
};

// 흰색 카드 오버레이 — pop 직후 페이드아웃하며 실제 이미지 노출
const CARD_FLASH_VARIANTS: Variants = {
  hidden: { opacity: 1 },
  visible: (i: number) => ({
    opacity: 0,
    transition: {
      duration: 0.25,
      delay: i * CARD_STAGGER + POP_DURATION + 0.15,
      ease: "easeOut",
    },
  }),
};

interface ResultCardProps {
  /** 전체 순번 (stagger delay 계산용) */
  index: number;
  /** 카드 이미지 경로 */
  imageSrc: string;
  /** 반응형 카드 크기 클래스 */
  sizeClass: string;
  /** 흰색 카드 후광(glow) 클래스 */
  glowClass: string;
}

/** 결과 카드 1장 — 흰색 카드(후광) → 실제 이미지 전환 */
const ResultCard = ({ index, imageSrc, sizeClass, glowClass }: ResultCardProps) => (
  <motion.div
    custom={index}
    variants={CARD_VARIANTS}
    className={`relative ${sizeClass}`}
  >
    <Image
      src={imageSrc}
      alt="추출 결과"
      width={174}
      height={268}
      className="h-auto w-full select-none rounded-md"
    />
    <motion.div
      custom={index}
      variants={CARD_FLASH_VARIANTS}
      className={`pointer-events-none absolute inset-0 rounded-md bg-white ring-2 ring-white ${glowClass}`}
    />
  </motion.div>
);

interface ResultCardsProps {
  cardsControls: ExtractionControls;
  /** 결과 카드 수 (1 또는 10) */
  count: number;
  /** API 추출 결과 (카드별 이미지 결정용) */
  results: DrawResultItem[];
}

/** 최종 결과 카드 — 1장이면 중앙 단일, 10장이면 데스크탑 2×5 / 모바일 2·3·3·2 */
export const ResultCards = ({ cardsControls, count, results }: ResultCardsProps) => {
  const isSingle = count === 1;
  const mobileRows = isSingle ? [1] : MOBILE_ROWS;

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center"
      initial="hidden"
      animate={cardsControls}
    >
      {/* 모바일 */}
      <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-3 md:hidden">
        {mobileRows.map((rowCount, rowIdx) => {
          const startIdx = mobileRows.slice(0, rowIdx).reduce((a, b) => a + b, 0);
          return (
            <div key={rowIdx} className="flex justify-center gap-5">
              {Array.from({ length: rowCount }).map((_, i) => (
                <ResultCard
                  key={i}
                  index={startIdx + i}
                  imageSrc={getCardImagePath(results[startIdx + i])}
                  sizeClass={isSingle ? "w-[40vw] max-w-[180px]" : "w-[24vw] max-w-[110px]"}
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
            sizeClass={isSingle ? "w-[16vw] max-w-[220px]" : "w-[12vw] max-w-[150px]"}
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
