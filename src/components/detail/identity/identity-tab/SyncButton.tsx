"use client";

import { useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useSyncStore } from "@/zustand/useSyncStore";
import { cn } from "@/lib/utils";
import sinnersData from "@/constants/sinners.json";
import { trackEvent, type TabName } from "@/lib/analytics";
import { getSyncLevel } from "@/lib/detailTracking";

interface SyncButtonProps {
  character?: string;
  /** 동기화 단계 수. 3이면 III/IV/V, 그 외엔 III/IV. */
  syncCount?: number;
  /** 버튼이 보이는 탭 */
  tabName: TabName;
}

const SYNC_LABELS = ["III", "IV", "V"];

const SyncButton = ({ character, syncCount = 2, tabName }: SyncButtonProps) => {
  const synchronization = useSyncStore((state) => state.synchronization);
  const setSynchronization = useSyncStore((state) => state.setSynchronization);

  const levels = Math.min(Math.max(syncCount, 2), SYNC_LABELS.length);
  const current = Math.min(synchronization, levels - 1);

  const sinnerIdx = character
    ? sinnersData.findIndex((s) => s.name === character)
    : -1;
  const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;

  const hasV = levels >= 3;

  // 무한 캐러셀 트랙: [V클론, III..V, III클론]. trackPos 1..levels가 실제 단계.
  const slots = levels + 2;
  const trackLabels = [
    SYNC_LABELS[levels - 1],
    ...SYNC_LABELS.slice(0, levels),
    SYNC_LABELS[0],
  ];
  const [trackPos, setTrackPos] = useState(current + 1);
  const [isAnimated, setIsAnimated] = useState(true);
  const isWrapping = trackPos === 0 || trackPos === levels + 1;

  // 외부에서 동기화 단계가 바뀐 경우 렌더 중 트랙 위치 보정
  const [prevCurrent, setPrevCurrent] = useState(current);
  if (prevCurrent !== current) {
    setPrevCurrent(current);
    const real =
      trackPos === 0 ? levels - 1 : trackPos === levels + 1 ? 0 : trackPos - 1;
    if (real !== current) {
      setTrackPos(current + 1);
    }
  }

  useEffect(() => {
    if (isAnimated) return;
    // 클론 → 실제 위치로 스냅한 뒤 다음 프레임에 트랜지션 복원
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setIsAnimated(true))
    );
    return () => cancelAnimationFrame(id);
  }, [isAnimated]);

  /** 사용자가 누른 단계 변경. 값이 그대로면 보내지 않는다 */
  const changeLevel = (next: number) => {
    setSynchronization(next);
    if (next !== current) {
      trackEvent("detail_sync_change", { sync_level: getSyncLevel(next), tab_name: tabName });
    }
  };

  const handlePrev = () => {
    if (isWrapping) return;
    setTrackPos((pos) => pos - 1);
    changeLevel(current <= 0 ? levels - 1 : current - 1);
  };

  const handleNext = () => {
    if (isWrapping) return;
    setTrackPos((pos) => pos + 1);
    changeLevel(current >= levels - 1 ? 0 : current + 1);
  };

  const handleTrackTransitionEnd = (
    e: React.TransitionEvent<HTMLDivElement>
  ) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (trackPos === 0) {
      setIsAnimated(false);
      setTrackPos(levels);
    } else if (trackPos === levels + 1) {
      setIsAnimated(false);
      setTrackPos(1);
    }
  };

  return (
    <div
      className={cn(
        "relative flex h-10 w-full items-center justify-end gap-2 overflow-hidden rounded-t-lg bg-primary-500 px-2 pt-2 font-sansLight text-sm text-white sm:mb-1 sm:h-14 sm:justify-center sm:overflow-visible sm:rounded-bl-lg sm:rounded-br-none sm:rounded-tl-lg sm:rounded-tr-none sm:pt-0",
        hasV ? "sm:pl-3" : "sm:pr-0"
      )}
    >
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

      {hasV ? (
        <div className="relative z-10 flex h-8 items-center rounded bg-primary-450 sm:h-8">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="이전 동기화 단계"
            className="flex h-8 w-4 items-center justify-center text-primary-200 transition-colors hover:text-primary-100 sm:h-8 sm:w-5"
          >
            <FaChevronLeft className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          </button>

          <div className="relative h-8 w-8 overflow-hidden rounded bg-primary-300 sm:h-8 sm:w-8">
            <div
              className={cn(
                "flex h-full ease-out",
                isAnimated && "transition-transform duration-300"
              )}
              style={{
                width: `${slots * 100}%`,
                transform: `translateX(-${trackPos * (100 / slots)}%)`,
              }}
              onTransitionEnd={handleTrackTransitionEnd}
            >
              {trackLabels.map((label, index) => (
                <div
                  key={`${label}-${index}`}
                  className={cn(
                    "flex h-full shrink-0 items-center justify-center text-xs font-bold text-primary-100 sm:text-sm",
                    label === "V" && "[text-shadow:0_0_4px_#FF0000]"
                  )}
                  style={{ width: `${100 / slots}%` }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="다음 동기화 단계"
            className="flex h-8 w-4 items-center justify-center text-primary-200 transition-colors hover:text-primary-100 sm:h-8 sm:w-5"
          >
            <FaChevronRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          </button>
        </div>
      ) : (
        <div
          role="group"
          aria-label="동기화 레벨 선택"
          className="h-5.5 relative z-10 flex min-w-24 items-center overflow-hidden rounded bg-primary-450 sm:h-8 sm:w-fit sm:min-w-0 sm:justify-between"
        >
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
              onClick={() => changeLevel(index)}
              aria-pressed={current === index}
              aria-label={`${label}동기화`}
              className={cn(
                "relative z-10 flex-1 px-2 py-0.5 text-base font-bold transition-colors duration-200 sm:flex sm:h-8 sm:w-9 sm:flex-none sm:items-center sm:justify-center sm:px-0 sm:py-0",
                current === index ? "text-primary-100" : "text-primary-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SyncButton;
