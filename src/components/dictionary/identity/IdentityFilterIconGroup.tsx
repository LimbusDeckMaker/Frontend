import Image from "next/image";
import { cn } from "@/lib/utils";

interface IconItem {
  name: string;
  imgSrc: string;
}

interface IdentityFilterIconGroupProps {
  items: IconItem[];
  selected: string[];
  onToggle: (name: string) => void;
}

/** 시안의 아이콘 필터 — 35px 박스 4열 */
const IdentityFilterIconGroup = ({
  items,
  selected,
  onToggle,
}: IdentityFilterIconGroupProps) => (
  <div className="grid grid-cols-4 gap-5">
    {items.map((item) => {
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
            "flex size-[35px] items-center justify-center rounded-[1px] border",
            isSelected
              ? "border-primary-100/70 bg-primary-200/50"
              : "border-primary-200/50 bg-[#070402] hover:bg-primary-400"
          )}
        >
          <Image
            src={item.imgSrc}
            alt=""
            width={26}
            height={26}
            unoptimized
            loading="lazy"
            className="h-[26px] w-[26px] object-contain"
          />
        </button>
      );
    })}
  </div>
);

export default IdentityFilterIconGroup;
