import useToggleButtons from "@/hooks/useToggleButtons";
import FilterButton from "./FilterButton";
import { useEffect, useRef } from "react";
import { Tooltip } from "@material-tailwind/react";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import useGetEngName from "@/hooks/useGetEngName";

interface Content {
  name: string;
}

interface FilterButtonGroupProps {
  title: string;
  content: Content[];
  src: string;
  buttonType?: string;
  propertyToSaveTo: string;
  PageType: string;
}

const FilterButtonGroup = ({
  title,
  content,
  src,
  buttonType,
  propertyToSaveTo,
  PageType,
}: FilterButtonGroupProps) => {
  const [buttons, toggleButton] = useToggleButtons(
    content.map((item) => item.name)
  );
  const didInitializeRef = useRef(false);

  const NAME_TO_INDEX: Record<string, number> = {
    이상: 1,
    파우스트: 2,
    돈키호테: 3,
    료슈: 4,
    뫼르소: 5,
    홍루: 6,
    히스클리프: 7,
    이스마엘: 8,
    로쟈: 9,
    싱클레어: 10,
    오티스: 11,
    그레고르: 12,
  };

  const getEngName = useGetEngName();

  const options = useIdentityFilterStore((state) => state.options);
  const setOptions = useIdentityFilterStore((state) => state.setOptions);
  const egoOptions = useEgoFilterStore((state) => state.options);
  const setEgoOptions = useEgoFilterStore((state) => state.setOptions);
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
    const currentValue =
      currentOptions[propertyToSaveTo as keyof typeof currentOptions];

    if (isSameSelection(currentValue, selectedButtons)) {
      return;
    }

    if (PageType === "Identity") {
      setOptions({
        ...options,
        [propertyToSaveTo as keyof typeof options]: selectedButtons,
      });
    } else if (PageType === "Ego") {
      setEgoOptions({
        ...egoOptions,
        [propertyToSaveTo as keyof typeof egoOptions]: selectedButtons,
      });
    } else if (PageType === "Passive") {
      setPassiveOptions({
        ...passiveOptions,
        [propertyToSaveTo as keyof typeof passiveOptions]: selectedButtons,
      });
    }
  };

  useEffect(() => {
    const initialOptions = getCurrentOptions();
    const initialSelectedButtons =
      initialOptions[propertyToSaveTo as keyof typeof initialOptions];

    if (initialSelectedButtons && Array.isArray(initialSelectedButtons)) {
      initialSelectedButtons.forEach((buttonName) => {
        const button = buttons.find((button) => button.name === buttonName);
        if (button) {
          toggleButton(buttonName);
        }
      });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      <span className="text-xs flex items-center">
        {title}
        {title === "사용 자원" && (
          <Tooltip
            placement="right"
            content={
              <span className="text-xs">
                선택한 모든 자원을 요구하는 에고를 보여줍니다.
              </span>
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className="h-3.5 w-3.5 cursor-pointer text-primary-100 ml-0.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
              />
            </svg>
          </Tooltip>
        )}
      </span>

      <div
        className={`
    grid
    gap-1.5
    ${buttonType === "largeText" ? "grid-cols-3" : "grid-cols-6"}
  `}
      >
        {content.map((item, index) => {
          const isLogoPath = src.includes("/assets/profile/logo/");
          const fileBase = isLogoPath
            ? String(
                NAME_TO_INDEX[item.name] ??
                  content.findIndex((c) => c.name === item.name) + 1
              )
            : getEngName(item.name);
          return (
            <FilterButton
              key={`button:${index}`}
              name={item.name}
              imgSrc={`${src}${fileBase}.webp`}
              type={buttonType}
              isSelected={buttons[index].isSelected}
              onClick={() => toggleButton(item.name)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FilterButtonGroup;
