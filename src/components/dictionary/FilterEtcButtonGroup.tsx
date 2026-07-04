import React, { useEffect, useRef } from "react";
import useToggleButtons from "@/hooks/useToggleButtons";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import FilterEtcButton from "./FilterEtcButton";

interface Content {
  name: string;
}

interface FilterEtcButtonGroupProps {
  title: string;
  content: Content[];
  propertyToSaveTo: string;
  PageType: string;
}

const FilterEtcButtonGroup = ({
  title,
  content,
  PageType,
  propertyToSaveTo,
}: FilterEtcButtonGroupProps) => {
  const [buttons, toggleButton] = useToggleButtons(
    content.map((item) => item.name)
  );
  const didInitializeRef = useRef(false);

  const setOptions = useIdentityFilterStore((state) => state.setOptions);
  const setEgoOptions = useEgoFilterStore((state) => state.setOptions);
  const options = useIdentityFilterStore((state) => state.options);
  const egoOptions = useEgoFilterStore((state) => state.options);
  const passiveOptions = usePassiveFilterStore((state) => state.options);
  const setPassiveOptions = usePassiveFilterStore((state) => state.setOptions);

  const getCurrentOptions = () => {
    if (PageType === "Identity") return options;
    if (PageType === "Ego") return egoOptions;
    return passiveOptions;
  };

  const isSameSelection = (currentValue: unknown, selectedButtons: string[]) =>
    Array.isArray(currentValue) &&
    currentValue.length === selectedButtons.length &&
    currentValue.every((value, index) => value === selectedButtons[index]);

  const savePropertyToOptions = (selectedButtons: string[]) => {
    const currentOptions = getCurrentOptions();
    const currentValue = currentOptions[propertyToSaveTo];

    if (isSameSelection(currentValue, selectedButtons)) {
      return;
    }

    if (PageType === "Identity") {
      setOptions({
        ...options,
        [propertyToSaveTo]: selectedButtons,
      });
    } else if (PageType === "Ego") {
      setEgoOptions({
        ...egoOptions,
        [propertyToSaveTo]: selectedButtons,
      });
    } else if (PageType === "Passive") {
      setPassiveOptions({
        ...passiveOptions,
        [propertyToSaveTo]: selectedButtons,
      });
    }
  };

  useEffect(() => {
    if (!didInitializeRef.current) {
      didInitializeRef.current = true;
      return;
    }

    savePropertyToOptions(
      buttons.filter((button) => button.isSelected).map((button) => button.name)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buttons]);

  return (
    <div>
      <span className="text-xs">{title}</span>
      <div className="grid grid-cols-3 gap-1.5">
        {content.map((item, index) => (
          <FilterEtcButton
            key={index}
            name={item.name}
            isSelected={buttons[index].isSelected}
            onClick={() => toggleButton(item.name)}
          />
        ))}
      </div>
    </div>
  );
};

export default FilterEtcButtonGroup;
