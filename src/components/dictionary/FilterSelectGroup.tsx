import FilterSelect from "./FilterSelect";
import {
  asSelection,
  useFilterStore,
  type FilterPageType,
} from "@/hooks/useFilterStore";

interface Option {
  value: string;
  label: string;
}

interface FilterSelectGroupProps {
  title: string;
  optionList: Option[];
  propertyToSaveTo: string;
  PageType: FilterPageType;
  zIndex: string;
}

const FilterSelectGroup = ({
  title,
  optionList,
  propertyToSaveTo,
  PageType,
  zIndex,
}: FilterSelectGroupProps) => {
  // 선택값은 store에서 파생 — 페이지 재진입·초기화 후에도 화면과 실제 필터가 일치
  const { options, patchOptions } = useFilterStore(PageType);
  const selectedOption = asSelection(options[propertyToSaveTo]).flatMap(
    (value) => optionList.filter((option) => option.value === value)
  );

  return (
    <div className={zIndex}>
      <span className=" text-xs flex">{title}</span>
      <div className="text-sm text-white font-sansLight">
        <FilterSelect
          title={title}
          optionList={optionList}
          selectedOption={selectedOption}
          onSelectChange={(selected) =>
            patchOptions({
              [propertyToSaveTo]: selected.map((option) => option.value),
            })
          }
        />
      </div>
    </div>
  );
};

export default FilterSelectGroup;
