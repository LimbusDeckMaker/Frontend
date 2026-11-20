"use client";

import { useState } from "react";
import { normalizeRange } from "@/lib/identityFilterRange";

interface IdentityFilterRangeProps {
  title: string;
  lo: number;
  hi: number;
  min: number;
  max: number;
  /** 포커스가 해제되고 값이 바뀐 경우에만 호출 */
  onCommit: (min: number, max: number) => void;
}

const INPUT_CLASS =
  "h-[30px] w-[55px] rounded-[1px] border border-primary-200/50 bg-[#070402] text-center text-primary-100 outline-none focus:border-primary-100";

/** 시안의 `min ~ max` 숫자 입력 — blur(또는 Enter) 시점에 값을 확정해 API를 호출한다 */
const IdentityFilterRange = ({
  title,
  lo,
  hi,
  min,
  max,
  onCommit,
}: IdentityFilterRangeProps) => {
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
      className={INPUT_CLASS}
    />
  );

  return (
    <div className="flex items-center justify-between">
      <span className="w-[60px] shrink-0">{title}</span>
      {renderInput(0)}
      <span className="text-primary-200">~</span>
      {renderInput(1)}
    </div>
  );
};

export default IdentityFilterRange;
