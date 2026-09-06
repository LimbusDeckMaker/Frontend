"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { drawExtraction, type DrawResultItem } from "@/api/extractionApi";
import { useExtractionSequence } from "@/hooks/useExtractionSequence";
import { useExtractionLogStore } from "@/zustand/useExtractionLogStore";
import { ExtractionHeader } from "./ExtractionHeader";
import { ExtractionStage } from "./ExtractionStage";

/** 추출 페이지 — 헤더와 스테이지가 추출 완료 상태·결과 카드를 공유 */
export const ExtractionScreen = () => {
  const sequence = useExtractionSequence();
  const addDrawResults = useExtractionLogStore((state) => state.addDrawResults);
  const resetLog = useExtractionLogStore((state) => state.resetLog);
  const [count, setCount] = useState(10);
  const [results, setResults] = useState<DrawResultItem[]>([]);
  const [isProbabilityOpen, setIsProbabilityOpen] = useState(false);

  const { mutate: draw } = useMutation({
    mutationFn: (drawCount: number) => drawExtraction("normal", drawCount),
    onSuccess: (data) => {
      setResults(data);
      addDrawResults(data);
    },
    onError: () => {
      toast.error("추출에 실패했습니다.");
    },
  });

  const handleHome = () => {
    resetLog();
    sequence.resetToIdle();
  };

  const handleExtract = (nextCount: number) => {
    // 모션 재생 중엔 연속 클릭으로 drawExtraction 중복 호출 방지
    if (sequence.isPlaying) return;
    setCount(nextCount);
    setResults([]);
    draw(nextCount);
    sequence.replay();
  };

  return (
    <>
      <ExtractionHeader
        hasExtracted={sequence.hasExtracted}
        onExtract={handleExtract}
        onHome={handleHome}
        onToggleProbability={() => setIsProbabilityOpen((prev) => !prev)}
        isPlaying={sequence.isPlaying}
      />
      <ExtractionStage
        sequence={sequence}
        count={count}
        results={results}
        onStageClick={() => handleExtract(10)}
        isProbabilityOpen={isProbabilityOpen}
        onCloseProbability={() => setIsProbabilityOpen(false)}
      />
    </>
  );
};
