import FilterSelect from "./FilterSelect";

interface Option {
  value: string;
  label: string;
}

interface FilterSelectGroupProps {
  title: string;
  optionList: Option[];
  selectedOption: Option[];
  onSelectChange: (option: readonly Option[]) => void;
  zIndex: string;
}

const FilterSelectGroup = ({
  title,
  optionList,
  selectedOption,
  onSelectChange,
  zIndex,
}: FilterSelectGroupProps) => {
  return (
    <div className={zIndex}>
      <span className=" text-xs flex">{title}</span>
      <div className="text-sm text-white font-sansLight">
        <FilterSelect
          title={title}
          optionList={optionList}
          selectedOption={selectedOption}
          onSelectChange={onSelectChange}
        />
      </div>
    </div>
  );
};

export default FilterSelectGroup;
