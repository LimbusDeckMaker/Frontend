"use client";

import { useExtractionSequence } from "@/hooks/useExtractionSequence";
import { ExtractionHeader } from "./ExtractionHeader";
import { ExtractionStage } from "./ExtractionStage";

/** 추출 페이지 — 헤더와 스테이지가 추출 완료 상태를 공유 */
export const ExtractionScreen = () => {
  const sequence = useExtractionSequence();

  return (
    <>
      <ExtractionHeader hasExtracted={sequence.hasExtracted} />
      <ExtractionStage sequence={sequence} />
    </>
  );
};
