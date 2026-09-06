"use client";

import { motion } from "framer-motion";
import { useState, type MouseEvent } from "react";
import type { DrawResultItem } from "@/api/extractionApi";
import {
  EXTRACTION_CEILING_SOUND,
  EXTRACTION_CEILING_VOLUME,
} from "@/constants/extractionAssets";
import type { ExtractionSequence } from "@/hooks/useExtractionSequence";
import { useExtractionLogStore } from "@/zustand/useExtractionLogStore";
import { ExtractionBackground } from "./ExtractionBackground";
import { ExtractionLogPanel } from "./ExtractionLogPanel";
import { ExtractionProbabilityOverlay } from "./ExtractionProbabilityOverlay";
import { ExtractionTeeth } from "./ExtractionTeeth";
import { ResultCards } from "./ResultCards";

interface ExtractionStageProps {
  sequence: ExtractionSequence;
  count: number;
  results: DrawResultItem[];
  /** 추출전 화면(스테이지) 클릭 시 실행 */
  onStageClick: () => void;
  /** 확률표 오버레이 노출 여부 */
  isProbabilityOpen: boolean;
  /** 확률표 오버레이 닫기 */
  onCloseProbability: () => void;
}

export const ExtractionStage = ({
  sequence,
  count,
  results,
  onStageClick,
  isProbabilityOpen,
  onCloseProbability,
}: ExtractionStageProps) => {
  const {
    flipCard,
    flipAllCards,
    playCardExposureSound,
    flippedIndices,
    hasExtracted,
    stageControls,
    upControls,
    downControls,
    bgControls,
    oldBgControls,
    newBgControls,
    wallControls,
    whiteControls,
    cardsControls,
  } = sequence;

  const { logItems, drawCount, crossedCeiling } = useExtractionLogStore();
  const [isLogOpen, setIsLogOpen] = useState(false);
  // 재추출 시작(hasExtracted false로 전환) 시 이전 LOG 패널 열림 상태가 남지 않도록 렌더 중 초기화
  const [prevHasExtracted, setPrevHasExtracted] = useState(hasExtracted);
  if (hasExtracted !== prevHasExtracted) {
    setPrevHasExtracted(hasExtracted);
    if (!hasExtracted) setIsLogOpen(false);
  }

  const isAllFlipped = flippedIndices.size === count;
  // 모든 카드가 flip 완료되는 순간 & 이번 추출로 200의 배수 지점을 넘겼으면 ceiling 사운드 재생
  const [prevIsAllFlipped, setPrevIsAllFlipped] = useState(isAllFlipped);
  if (isAllFlipped !== prevIsAllFlipped) {
    setPrevIsAllFlipped(isAllFlipped);
    if (isAllFlipped && crossedCeiling) {
      const ceilingAudio = new Audio(EXTRACTION_CEILING_SOUND);
      ceilingAudio.volume = EXTRACTION_CEILING_VOLUME;
      void ceilingAudio.play().catch(() => {});
    }
  }

  const handleActionButtonClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (isAllFlipped) {
      setIsLogOpen((prev) => !prev);
      return;
    }
    flipAllCards(count);
  };

  // 추출 완료 후엔 배경(카드 외 영역) 클릭이 재추출을 트리거하지 않도록 차단
  const handleStageClick = () => {
    if (hasExtracted) return;
    onStageClick();
  };

  return (
    <motion.div
      animate={stageControls}
      onClick={handleStageClick}
      className="relative h-[100dvh] w-full cursor-pointer overflow-hidden rounded-none bg-black md:aspect-video md:h-auto md:rounded-lg"
    >
      <ExtractionBackground
        bgControls={bgControls}
        oldBgControls={oldBgControls}
        newBgControls={newBgControls}
        wallControls={wallControls}
      />

      <ResultCards
        cardsControls={cardsControls}
        count={count}
        results={results}
        flippedIndices={flippedIndices}
        onCardFlip={flipCard}
        onCardAppear={playCardExposureSound}
      />

      {hasExtracted && (
        <>
          <ExtractionLogPanel
            isOpen={isLogOpen}
            drawCount={drawCount}
            logItems={logItems}
          />
          <button
            type="button"
            onClick={handleActionButtonClick}
            className="text-pretendard-regular absolute right-4 top-4 z-30 text-lg text-primary-200"
          >
            {isAllFlipped ? "log" : "SKIP"}
          </button>
        </>
      )}

      <ExtractionTeeth upControls={upControls} downControls={downControls} />

      {!hasExtracted && isProbabilityOpen && (
        <ExtractionProbabilityOverlay onClose={onCloseProbability} />
      )}

      <motion.div
        className="pointer-events-none absolute inset-0 z-[25] bg-white"
        initial={{ opacity: 0 }}
        animate={whiteControls}
      />
    </motion.div>
  );
};
