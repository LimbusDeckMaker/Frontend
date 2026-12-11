import Image from "next/image";
import { cn } from "@/lib/utils";

interface IconItem {
  name: string;
  imgSrc: string;
  /** true면 테두리·hover·클릭 없이 아이콘만 표시 (시안의 공격/방어 레벨 아이콘) */
  isStatic?: boolean;
}

interface FilterIconGroupProps {
  items: IconItem[];
  selected: string[];
  onToggle: (name: string) => void;
}

/** 시안의 아이콘 필터 — 4열 (마지막 줄은 가운데 정렬). 모바일 72px 박스 / PC(lg) 35px 박스 */
const BOX_CLASS = "flex h-[71px] w-[72px] items-center justify-center lg:size-[35px]";

const FilterIconGroup = ({
  items,
  selected,
  onToggle,
}: FilterIconGroupProps) => (
  <div className="flex flex-wrap justify-center gap-5">
    {items.map((item) => {
      const icon = (
        <Image
          src={item.imgSrc}
          alt={item.isStatic ? item.name : ""}
          width={26}
          height={26}
          unoptimized
          loading="lazy"
          className="size-[54px] object-contain lg:size-[26px]"
        />
      );

      if (item.isStatic) {
        return (
          <div key={item.name} className={BOX_CLASS}>
            {icon}
          </div>
        );
      }

      const isSelected = selected.includes(item.name);
      return (
        <button
          key={item.name}
          type="button"
          title={item.name}
          aria-label={item.name}
          aria-pressed={isSelected}
          onClick={() => onToggle(item.name)}
          className={cn(
            BOX_CLASS,
            "rounded-[1px] border",
            isSelected
              ? "border-primary-100/70 bg-primary-200/50"
              : "border-primary-200/50 bg-[#070402] hover:bg-primary-400"
          )}
        >
          {icon}
        </button>
      );
    })}
  </div>
);

export default FilterIconGroup;
