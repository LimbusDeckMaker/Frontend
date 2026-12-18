interface FilterChip {
  /** 어느 필터에서 온 값인지 — 같은 값이 여러 필터에 있어도 key가 겹치지 않게 */
  group: string;
  value: string;
}

interface FilterChipsProps {
  chips: FilterChip[];
  onRemove: (chip: FilterChip) => void;
}

/** 선택된 키워드·소속 등을 모아 보여주는 칩 목록 (`X`로 해제) */
const FilterChips = ({ chips, onRemove }: FilterChipsProps) => {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2.5 lg:mx-1">
      {chips.map((chip) => (
        <span
          key={`${chip.group}:${chip.value}`}
          className="flex h-[33px] items-center gap-[19px] bg-[#070402] pl-[15px] pr-1"
        >
          {chip.value}
          <button
            type="button"
            aria-label={`${chip.value} 선택 해제`}
            onClick={() => onRemove(chip)}
            className="text-primary-200 hover:text-primary-100"
          >
            X
          </button>
        </span>
      ))}
    </div>
  );
};

export type { FilterChip };
export default FilterChips;
