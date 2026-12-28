"use client";

import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";

export type SortOrder = "인기순" | "최신순";

interface SortOrderButtonProps {
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
}

const SortOrderButton = ({ sortOrder, setSortOrder }: SortOrderButtonProps) => {
  const isLatest = sortOrder === "최신순";

  const handleToggle = () => {
    setSortOrder(isLatest ? "인기순" : "최신순");
    trackEvent("review_sort_change", { sort_type: isLatest ? "popular" : "latest" });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isLatest}
      aria-label={isLatest ? "최신순" : "인기순"}
      className="relative pt-2 sm:pt-0 flex items-center justify-end sm:justify-center w-full h-8 sm:h-14 px-2 sm:px-2 font-sansLight text-sm text-white rounded-t-lg sm:rounded-tl-lg sm:rounded-bl-lg sm:rounded-tr-none sm:rounded-br-none bg-primary-500 overflow-hidden sm:overflow-visible sm:mb-1"
    >
      <div
        role="group"
        aria-label="정렬 순서 선택"
        className="relative z-10 flex items-center rounded overflow-hidden bg-primary-450 w-full sm:h-8 h-5.5"
      >
        {/* 슬라이딩 배경 인디케이터 */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 rounded bg-primary-300 transition-all duration-200 ease-out"
          style={{
            transform: isLatest ? "translateX(0)" : "translateX(100%)",
          }}
        />
        <span
          className={cn(
            "relative z-10 flex-1 flex items-center justify-center py-0.5 sm:py-0 text-sm font-bold transition-colors duration-200 pointer-events-none",
            isLatest ? "text-primary-100" : "text-primary-200"
          )}
        >
          최신순
        </span>
        <span
          className={cn(
            "relative z-10 flex-1 flex items-center justify-center py-0.5 sm:py-0 text-sm font-bold transition-colors duration-200 pointer-events-none",
            !isLatest ? "text-primary-100" : "text-primary-200"
          )}
        >
          인기순
        </span>
      </div>
    </button>
  );
};

export default SortOrderButton;
