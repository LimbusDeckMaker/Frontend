import Image from "next/image";
import { cn } from "@/lib/utils";

const GRADES = ["1", "2", "3"];

interface FilterGradeButtonsProps {
  selected: string[];
  onToggle: (grade: string) => void;
}

/** 시안의 `등급` 라벨 + 1·2·3 등급 버튼 (인격·패시브 공용). 모바일 98×54 / PC(lg) 55×30 */
const FilterGradeButtons = ({ selected, onToggle }: FilterGradeButtonsProps) => (
  <div className="flex flex-col gap-3.5 lg:gap-2.5">
    <span className="w-[62px] text-center lg:w-auto lg:text-left">등급</span>
    <div className="flex justify-between lg:mx-0.5">
      {GRADES.map((grade) => {
        const isSelected = selected.includes(grade);
        return (
          <button
            key={grade}
            type="button"
            aria-label={`등급 ${grade}`}
            aria-pressed={isSelected}
            onClick={() => onToggle(grade)}
            className={cn(
              "flex h-[54px] w-[98px] items-center justify-center rounded-[1px] border lg:h-[30px] lg:w-[55px]",
              isSelected
                ? "border-primary-100/70 bg-primary-200/50"
                : "border-primary-200/50 bg-[#070402] hover:bg-primary-400"
            )}
          >
            <Image
              src={`/assets/common/${grade}.webp`}
              alt=""
              width={40}
              height={22}
              unoptimized
              className="h-9 w-auto object-contain lg:h-[20px]"
            />
          </button>
        );
      })}
    </div>
  </div>
);

export default FilterGradeButtons;
