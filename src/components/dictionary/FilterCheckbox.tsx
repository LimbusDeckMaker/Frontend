import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FilterCheckboxProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

/** 시안의 작은 체크박스 + 라벨 (합가능·합불가·5동기화·에고 등급 등). 기본은 우측 정렬 */
const FilterCheckbox = ({
  label,
  checked,
  onChange,
  className,
}: FilterCheckboxProps) => (
  <label
    className={cn(
      "flex cursor-pointer items-center justify-end gap-2.5 text-primary-100",
      className
    )}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="peer sr-only"
    />
    <span
      aria-hidden
      className="flex size-[19px] shrink-0 items-center justify-center rounded-[1px] border border-primary-200 bg-[#070402] peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-primary-100 lg:size-[13px]"
    >
      {/* 시안의 체크 표시 — "v" 모양 */}
      {checked && (
        <svg viewBox="0 0 12 12" className="size-3 text-primary-100 lg:size-2">
          <path
            d="M2 4l4 4.5L10 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      )}
    </span>
    {label}
  </label>
);

export default FilterCheckbox;
