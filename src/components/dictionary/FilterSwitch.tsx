import { cn } from "@/lib/utils";

interface FilterSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}

/** 시안의 스위치 — 모바일 35×19 / PC(lg) 29×16. ON은 노브가 오른쪽으로 이동하고 primary-100 색 */
const FilterSwitch = ({ checked, onChange, ariaLabel }: FilterSwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className="relative h-[19px] w-[35px] shrink-0 rounded-full border border-primary-200 bg-[#070402] lg:h-4 lg:w-[29px]"
  >
    <span
      className={cn(
        "absolute top-1/2 size-3 -translate-y-1/2 rounded-full transition-[left] lg:size-2.5",
        checked
          ? "left-[19px] bg-primary-100 lg:left-[15px]"
          : "left-[2px] bg-primary-200"
      )}
    />
  </button>
);

export default FilterSwitch;
