"use client";

import { motion } from "framer-motion";
import type { ExtractionSequence } from "@/hooks/useExtractionSequence";
import { ExtractionBackground } from "./ExtractionBackground";
import { ExtractionTeeth } from "./ExtractionTeeth";
import { ResultCards } from "./ResultCards";

interface ExtractionStageProps {
  sequence: ExtractionSequence;
}

export const ExtractionStage = ({ sequence }: ExtractionStageProps) => {
  const {
    play,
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

  return (
    <motion.div
      animate={stageControls}
      onClick={play}
      className="relative h-[100dvh] w-full cursor-pointer overflow-hidden rounded-none bg-black md:aspect-video md:h-auto md:rounded-lg"
    >
      <ExtractionBackground
        bgControls={bgControls}
        oldBgControls={oldBgControls}
        newBgControls={newBgControls}
        wallControls={wallControls}
      />

      <ResultCards cardsControls={cardsControls} />

      <ExtractionTeeth upControls={upControls} downControls={downControls} />

      <motion.div
        className="pointer-events-none absolute inset-0 z-[25] bg-white"
        initial={{ opacity: 0 }}
        animate={whiteControls}
      />
    </motion.div>
  );
};
