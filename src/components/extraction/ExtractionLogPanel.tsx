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

  return (
    <div
      className="absolute inset-0 z-20 overflow-y-auto bg-primary-500/80 p-4 md:inset-y-0 md:left-auto md:right-0 md:w-[45%] md:bg-transparent md:bg-[linear-gradient(to_right,transparent_30%,black_70%),linear-gradient(to_bottom,transparent_50%,black_100%)] md:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="mb-4 font-pretendard-bold text-lg text-amber-400 md:text-2xl">
        {drawCount}/{DRAW_COUNT_CEILING}
      </p>

      <div className="flex flex-col gap-3">
        {logItems.map((item, i) => (
          <LogCard key={`${item.type}-${item.id}-${i}`} item={item} />
        ))}
      </div>
    </div>
  );
};
