import React from "react";
import {
  asSelection,
  useFilterStore,
  type FilterPageType,
} from "@/hooks/useFilterStore";
import { toggleSelection } from "@/lib/toggleSelection";
import FilterEtcButton from "./FilterEtcButton";

interface Content {
  name: string;
}

interface FilterEtcButtonGroupProps {
  title: string;
  content: Content[];
  propertyToSaveTo: string;
  PageType: FilterPageType;
}

const FilterEtcButtonGroup = ({
  title,
  content,
  PageType,
  propertyToSaveTo,
}: FilterEtcButtonGroupProps) => {
  const { options, patchOptions } = useFilterStore(PageType);
  const selected = asSelection(options[propertyToSaveTo]);
  const handleToggle = (name: string) =>
    patchOptions({
      [propertyToSaveTo]: toggleSelection(
        content.map((item) => item.name),
        selected,
        name
      ),
    });

  return (
    <div>
      <span className="text-xs">{title}</span>
      <div className="grid grid-cols-3 gap-1.5">
        {content.map((item, index) => (
          <FilterEtcButton
            key={index}
            name={item.name}
            isSelected={selected.includes(item.name)}
            onClick={() => handleToggle(item.name)}
          />
        ))}
      </div>
    </div>
  );
};

export default FilterEtcButtonGroup;
