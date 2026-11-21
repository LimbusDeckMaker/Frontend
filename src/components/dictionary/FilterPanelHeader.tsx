interface FilterPanelHeaderProps {
  title: string;
  onReset: () => void;
}

/** 필터 패널 상단 — 도감 이름 + 필터초기화 */
const FilterPanelHeader = ({ title, onReset }: FilterPanelHeaderProps) => (
  <div className="flex items-end justify-between">
    <span className="text-[30px] leading-none">{title}</span>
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
