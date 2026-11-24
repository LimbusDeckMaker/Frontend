import FilterButton from "./FilterButton";
import { Tooltip } from "@material-tailwind/react";
import {
  asSelection,
  useFilterStore,
  type FilterPageType,
} from "@/hooks/useFilterStore";
import { toggleSelection } from "@/lib/toggleSelection";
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
  PageType: FilterPageType;
}

const FilterButtonGroup = ({
  title,
  content,
  src,
  buttonType,
  propertyToSaveTo,
  PageType,
}: FilterButtonGroupProps) => {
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

  // 선택 상태는 store가 유일한 출처 — 여러 필터 인스턴스(사이드바·모바일 모달)가 항상 같은 값을 본다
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
              isSelected={selected.includes(item.name)}
              onClick={() => handleToggle(item.name)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FilterButtonGroup;
