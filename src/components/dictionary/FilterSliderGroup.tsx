import Slider from "@/ui/Slider";
import { useFilterStore } from "@/hooks/useFilterStore";

interface FilterSliderGroupProps {
  title: string;
  minValue: number;
  maxValue: number;
  name: string;
  isIdentityPage?: boolean;
}

const FilterSliderGroup = ({
  title,
  minValue,
  maxValue,
  name,
  isIdentityPage = true,
}: FilterSliderGroupProps) => {
  const { options, patchOptions } = useFilterStore(
    isIdentityPage ? "Identity" : "Ego"
  );
  const minKey = `min${name}`;
  const maxKey = `max${name}`;
  const value: [number, number] = [
    (options[minKey] as number | undefined) ?? minValue,
    (options[maxKey] as number | undefined) ?? maxValue,
  ];

  return (
    <div>
      <span className=" text-xs">{title}</span>
      <div className="text-sm text-white font-sansLight">
        <Slider
          min={minValue}
          max={maxValue}
          value={value}
          onChange={([min, max]) => patchOptions({ [minKey]: min, [maxKey]: max })}
        />
      </div>
    </div>
  );
};

export default FilterSliderGroup;
