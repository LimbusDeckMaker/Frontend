"use client";

import { motion } from "framer-motion";
import type { MouseEvent } from "react";
import type { DrawResultItem } from "@/api/extractionApi";
import type { ExtractionSequence } from "@/hooks/useExtractionSequence";
import { ExtractionBackground } from "./ExtractionBackground";
import { ExtractionTeeth } from "./ExtractionTeeth";
import { ResultCards } from "./ResultCards";

interface ExtractionStageProps {
  sequence: ExtractionSequence;
  count: number;
  results: DrawResultItem[];
  /** 추출전 화면(스테이지) 클릭 시 실행 */
  onStageClick: () => void;
}

export const ExtractionStage = ({
  sequence,
  count,
  results,
  onStageClick,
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

  const handleSkip = (e: MouseEvent) => {
    e.stopPropagation();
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
        <button
          type="button"
          onClick={handleSkip}
          className="absolute right-4 top-4 z-30 text-lg text-primary-100"
        >
          SKIP
        </button>
      )}

      <ExtractionTeeth upControls={upControls} downControls={downControls} />

      <motion.div
        className="pointer-events-none absolute inset-0 z-[25] bg-white"
        initial={{ opacity: 0 }}
        animate={whiteControls}
      />
    </motion.div>
  );
};
