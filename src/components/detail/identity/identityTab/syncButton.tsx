"use client";

import useStore from "@/zustand/store";
import { cn } from "@/lib/utils";
import sinnersData from "@/constants/sinners.json";

interface SyncButtonProps {
  character?: string;
  /** 동기화 단계 수. 3이면 III/IV/V, 그 외엔 III/IV. */
  syncCount?: number;
}

const SYNC_LABELS = ["III", "IV", "V"];

const SyncButton = ({ character, syncCount = 2 }: SyncButtonProps) => {
  const synchronization = useStore((state) => state.synchronizationState);
  const setSynchronization = useStore((state) => state.setSynchronizationState);

  const levels = Math.min(Math.max(syncCount, 2), SYNC_LABELS.length);
  const current = Math.min(synchronization.synchronization, levels - 1);

  // 좌측 컬럼(sm:w-[144px]) 안에 들어가도록 3단계일 땐 칸 너비를 줄임
  const segWidthClass = levels >= 3 ? "sm:w-6" : "sm:w-9";

  const sinnerIdx = character
    ? sinnersData.findIndex((s) => s.name === character)
    : -1;
  const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;

  const handleSelect = (index: number) => {
    setSynchronization({ synchronization: index });
  };

  return (
    <div className="relative flex h-8 w-full items-center justify-end gap-2 overflow-hidden rounded-t-lg bg-primary-500 px-2 pt-2 font-sansLight text-sm text-white sm:mb-1 sm:h-14 sm:justify-center sm:overflow-visible sm:rounded-bl-lg sm:rounded-br-none sm:rounded-tl-lg sm:rounded-tr-none sm:pr-0 sm:pt-0">
      {/* small 사이즈 시 왼쪽 136/330 배경 로고 - sm 이상에선 숨김 */}
      <div
        className="pointer-events-none absolute left-0 top-1/2 z-0 min-h-[600%] -translate-y-1/2 bg-left bg-no-repeat opacity-40 sm:hidden"
        style={{
          width: "calc(136 / 330 * 100%)",
          backgroundImage: `url(/assets/profile/logo/${logoNumber}.webp)`,
          backgroundSize: "100% auto",
        }}
      />
      <span className="relative z-10 whitespace-nowrap font-sans text-xs text-primary-100 sm:text-base">
        동기화
      </span>
      <div
        role="group"
        aria-label="동기화 레벨 선택"
        className="h-5.5 relative z-10 flex min-w-24 items-center overflow-hidden rounded bg-primary-450 sm:h-8 sm:w-fit sm:min-w-0 sm:justify-between"
      >
        {/* 슬라이딩 배경 인디케이터 */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 rounded bg-primary-300 transition-all duration-200 ease-out"
          style={{
            width: `${100 / levels}%`,
            transform: `translateX(${current * 100}%)`,
          }}
        />
        {SYNC_LABELS.slice(0, levels).map((label, index) => (
          <button
            key={label}
            type="button"
            onClick={() => handleSelect(index)}
            aria-pressed={current === index}
            aria-label={`${label}동기화`}
            className={cn(
              "relative z-10 flex-1 px-2 py-0.5 text-base font-bold transition-colors duration-200 sm:flex sm:h-8 sm:flex-none sm:items-center sm:justify-center sm:px-0 sm:py-0",
              segWidthClass,
              current === index ? "text-primary-100" : "text-primary-200"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SyncButton;
