interface FilterCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** 시안의 작은 체크박스 + 라벨 (합가능·합불가·5동기화 등) */
const FilterCheckbox = ({ label, checked, onChange }: FilterCheckboxProps) => (
  <label className="flex items-center justify-end gap-1.5 text-[14px] text-primary-200">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="size-3 accent-primary-200"
    />
    {label}
  </label>
);

export default FilterCheckbox;
