import { cn } from "@/lib/utils";
import FilterSwitch from "./FilterSwitch";

interface FilterSwitchRowProps {
  leftLabel: string;
  rightLabel: string;
  /** true = 오른쪽 선택 */
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** 어느 쪽도 선택하지 않은 상태 — 두 라벨 모두 흐리게 */
  isUnset?: boolean;
}

/** 시안의 `왼쪽 라벨 [스위치] 오른쪽 라벨` — 선택된 쪽 라벨이 밝다 (사용자원/에고죄악, 공명/보유) */
const FilterSwitchRow = ({
  leftLabel,
  rightLabel,
  checked,
  onChange,
  isUnset = false,
}: FilterSwitchRowProps) => {
  const labelClass = (isActive: boolean) =>
    cn(
      "whitespace-nowrap hover:text-primary-100",
      isActive && !isUnset ? "text-primary-100" : "text-primary-200"
    );

  return (
    <div className="flex items-center justify-center gap-4 lg:gap-[13px]">
      <button
        type="button"
        aria-pressed={!checked && !isUnset}
        onClick={() => onChange(false)}
        className={labelClass(!checked)}
      >
        {leftLabel}
      </button>
      <FilterSwitch
        checked={checked}
        onChange={onChange}
        ariaLabel={`${leftLabel} / ${rightLabel} 전환`}
      />
      <button
        type="button"
        aria-pressed={checked && !isUnset}
        onClick={() => onChange(true)}
        className={labelClass(checked)}
      >
        {rightLabel}
      </button>
    </div>
  );
};

export default FilterSwitchRow;
