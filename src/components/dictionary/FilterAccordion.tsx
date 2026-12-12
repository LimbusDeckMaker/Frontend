"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface FilterAccordionProps {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}

/** 시안의 `+` 아코디언 — 펼치면 옵션 토글 버튼 목록 */
const FilterAccordion = ({
  title,
  options,
  selected,
  onToggle,
}: FilterAccordionProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between border-b border-primary-200/50 pb-3.5 pl-1 pr-[13px] text-left lg:mx-1 lg:w-[calc(100%-8px)] lg:pb-2 lg:pl-0 lg:pr-0"
      >
        <span>{title}</span>
        {/* 시안의 12~13px 아이콘 — 가로 막대 + (닫힘일 때만) 세로 막대 */}
        <span
          aria-hidden
          className={cn(
            "relative block size-[13px] text-primary-200 lg:size-3 before:absolute before:left-0 before:top-1/2 before:h-[1.5px] before:w-full before:-translate-y-1/2 before:bg-current",
            !isOpen &&
              "after:absolute after:left-1/2 after:top-0 after:h-full after:w-[1.5px] after:-translate-x-1/2 after:bg-current"
          )}
        />
      </button>
      {isOpen && (
        <div className="scrollbar-primary mt-2.5 flex max-h-[320px] flex-col gap-2.5 overflow-y-auto text-primary-200 lg:mx-0.5 lg:max-h-48 lg:gap-[3px]">
          {/* keyword.json에 같은 이름(광전·지령)이 중복돼 key 충돌 → Set으로 중복 제거 */}
          {[...new Set(options)].map((option) => {
            const isSelected = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggle(option)}
                className="flex h-[43px] shrink-0 items-center justify-between bg-[#070402] pl-2.5 pr-[13px] text-left hover:bg-primary-400 lg:h-[33px] lg:pr-2"
              >
                {option}
                {/* 시안의 라디오형 표시 — 선택 시 링 50% + 중앙 primary-100 점 */}
                <span
                  aria-hidden
                  className={cn(
                    "flex size-[22px] items-center justify-center rounded-full border lg:size-4",
                    isSelected ? "border-primary-200/50" : "border-primary-200"
                  )}
                >
                  {isSelected && (
                    <span className="size-3.5 rounded-full bg-primary-100 lg:size-2.5" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FilterAccordion;
