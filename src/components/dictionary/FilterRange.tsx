"use client";

import { useState } from "react";
import { normalizeRange } from "@/lib/dictionaryFilterRange";
import { cn } from "@/lib/utils";

interface FilterRangeProps {
  title: string;
  lo: number;
  hi: number;
  min: number;
  max: number;
  /** 포커스가 해제되고 값이 바뀐 경우에만 호출 */
  onCommit: (min: number, max: number) => void;
}

const INPUT_CLASS =
  "h-[52px] w-[96px] rounded-[1px] border border-primary-200/50 bg-[#070402] text-center text-[48px] outline-none focus:border-primary-100 lg:h-[30px] lg:w-[55px] lg:text-[21px]";

/** 시안의 `min ~ max` 숫자 입력 — blur(또는 Enter) 시점에 값을 확정해 API를 호출한다 */
const FilterRange = ({
  title,
  lo,
  hi,
  min,
  max,
  onCommit,
}: FilterRangeProps) => {
  const [draft, setDraft] = useState<[string, string]>([
    String(min),
    String(max),
  ]);

  // 스토어 값이 바뀌면(초기화 등) 입력값도 동기화 — render-time 상태 조정
  const [syncedRange, setSyncedRange] = useState({ min, max });
  if (syncedRange.min !== min || syncedRange.max !== max) {
    setSyncedRange({ min, max });
    setDraft([String(min), String(max)]);
  }

  const handleBlur = () => {
    const [nextMin, nextMax] = normalizeRange(draft[0], draft[1], { lo, hi });
    setDraft([String(nextMin), String(nextMax)]);
    if (nextMin !== min || nextMax !== max) onCommit(nextMin, nextMax);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") e.currentTarget.blur();
  };

  const renderInput = (index: 0 | 1) => (
    <input
      type="text"
      inputMode="numeric"
      aria-label={`${title} ${index === 0 ? "최소" : "최대"}`}
      value={draft[index]}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "");
        setDraft((prev) => (index === 0 ? [digits, prev[1]] : [prev[0], digits]));
      }}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      // 시안: 기본값(범위 끝)이면 primary-200, 사용자가 바꾼 값이면 primary-100
      className={cn(
        INPUT_CLASS,
        (index === 0 ? min === lo : max === hi)
          ? "text-primary-200"
          : "text-primary-100"
      )}
    />
  );

  return (
    <div className="flex items-center justify-between">
      {/* 모바일: 62px 라벨 열 중앙 정렬 + 입력까지 31px / PC(lg): 60px 좌측 정렬 */}
      <span className="w-[93px] shrink-0 pr-[31px] text-center lg:w-[60px] lg:pr-0 lg:text-left">
        {title}
      </span>
      {renderInput(0)}
      <span className="w-16 text-center text-[46px] text-primary-200 lg:w-auto lg:text-[21px]">
        ~
      </span>
      {renderInput(1)}
    </div>
  );
};

export default FilterRange;
