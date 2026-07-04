import { useEffect, useState } from "react";
import Slider from "@/ui/Slider";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";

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
  const [value, setValue] = useState<[number, number]>([minValue, maxValue]);

  const options = useIdentityFilterStore((state) => state.options);
  const setOptions = useIdentityFilterStore((state) => state.setOptions);
  const egoOptions = useEgoFilterStore((state) => state.options);
  const setEgoOptions = useEgoFilterStore((state) => state.setOptions);

  useEffect(() => {
    if (isIdentityPage) {
      const currentMin = options[`min${name}`];
      const currentMax = options[`max${name}`];

      if (currentMin !== value[0] || currentMax !== value[1]) {
        setOptions({
          ...options,
          [`min${name}`]: value[0],
          [`max${name}`]: value[1],
        });
      }
    } else {
      const currentMin = egoOptions[`min${name}`];
      const currentMax = egoOptions[`max${name}`];

      if (currentMin !== value[0] || currentMax !== value[1]) {
        setEgoOptions({
          ...egoOptions,
          [`min${name}`]: value[0],
          [`max${name}`]: value[1],
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isIdentityPage, name, setOptions, setEgoOptions]);

  return (
    <div>
      <span className=" text-xs">{title}</span>
      <div className="text-sm text-white font-sansLight">
        <Slider
          min={minValue}
          max={maxValue}
          value={value}
          onChange={setValue}
        />
      </div>
    </div>
  );
};

export default FilterSliderGroup;
