import { cn } from "@/lib/utils";

interface FilterPanelHeaderProps {
  title: string;
  onReset: () => void;
  className?: string;
}

/** 필터 패널 상단 — (모바일) 필터 아이콘 + 도감 이름 + 필터초기화 */
const FilterPanelHeader = ({
  title,
  onReset,
  className,
}: FilterPanelHeaderProps) => (
  <div
    className={cn("flex items-center justify-between lg:items-end", className)}
  >
    <div className="flex items-center gap-4">
      <svg
        aria-hidden
        viewBox="24 104 25 26"
        className="ml-[5px] h-[26px] w-[25px] fill-primary-100 stroke-primary-100 lg:hidden"
        strokeWidth={2}
      >
        <path d="M40 127V117L47 110V106H26V110L33 117V124L39 128L40 127Z" />
      </svg>
      <span className="text-[30px] leading-none">{title}</span>
    </div>
    <button
      type="button"
      onClick={onReset}
      className="text-[14px] text-primary-200 hover:text-primary-100"
    >
      필터초기화
    </button>
  </div>
);

export default FilterPanelHeader;
