"use client";

import type { DrawResultItem } from "@/api/extractionApi";
import { DRAW_COUNT_CEILING } from "@/zustand/useExtractionLogStore";
import { LogCard } from "./LogCard";

interface ExtractionLogPanelProps {
  isOpen: boolean;
  drawCount: number;
  logItems: DrawResultItem[];
}

/** LOG 버튼으로 표시/숨김 토글되는 우측 뽑기 기록 패널 */
export const ExtractionLogPanel = ({
  isOpen,
  drawCount,
  logItems,
}: ExtractionLogPanelProps) => {
  if (!isOpen) return null;

  const hasHighGrade = logItems.some(
    (item) => item.type === "ego" || item.grade === "3"
  );

  return (
    <div
      className="absolute inset-0 z-20 overflow-y-auto bg-primary-500/80 p-4 md:inset-y-0 md:left-auto md:right-0 md:w-[45%] md:bg-transparent md:bg-[linear-gradient(to_left,rgba(0,0,0,1)_0%,rgba(0,0,0,1)_65%,rgba(0,0,0,0)_100%)] md:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="ml-auto max-w-[320px]">
        <p className="font-pretendard-bold mb-4 text-lg text-amber-400 md:text-2xl">
          {drawCount}/{DRAW_COUNT_CEILING}
        </p>

        {!hasHighGrade && (
          <div className="mb-3 flex h-[80px] w-full items-center justify-center rounded-[5px] border border-[#6d421a] px-4 text-center">
            <p className="font-pretendard-bold whitespace-pre-line text-[19px] leading-[20px] text-[#996633]">
              {"아직 고등급 인격 또는 에고가\n관측되지 않았습니다. 단테."}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {logItems.map((item, i) => (
            <LogCard key={`${item.type}-${item.id}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};
