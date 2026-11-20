"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface IdentityFilterAccordionProps {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}

/** 시안의 `+` 아코디언 — 펼치면 옵션 토글 버튼 목록 */
const IdentityFilterAccordion = ({
  title,
  options,
  selected,
  onToggle,
}: IdentityFilterAccordionProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between border-b border-primary-200/50 pb-2 text-left"
      >
        <span>{title}</span>
        <span className="text-primary-200">{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && (
        <div className="mt-2 flex max-h-48 flex-wrap gap-1.5 overflow-y-auto text-[14px]">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={selected.includes(option)}
              onClick={() => onToggle(option)}
              className={cn(
                "rounded-[1px] border px-2 py-1",
                selected.includes(option)
                  ? "border-primary-100/70 bg-primary-200/50"
                  : "border-primary-200/50 bg-[#070402] hover:bg-primary-400"
              )}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default IdentityFilterAccordion;
