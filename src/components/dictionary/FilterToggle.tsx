import FilterSwitch from "./FilterSwitch";

interface FilterToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** 시안의 라벨 + 스위치 (예: 3동기화 일러스트). 모바일은 우측 정렬, PC(lg)는 양끝 정렬 */
const FilterToggle = ({ label, checked, onChange }: FilterToggleProps) => (
  <div className="flex items-center justify-end gap-4 text-primary-200 lg:-mb-0.5 lg:justify-between">
    <span>{label}</span>
    {/* TODO(시안 확인 필요): 시안에 ON 상태가 없는 토글(3동기화 일러스트)의 ON 모양은 스위치 공통 스타일(노브 우측 + primary-100)로 임의 적용 */}
    <FilterSwitch checked={checked} onChange={onChange} ariaLabel={label} />
  </div>
);

export default FilterToggle;
