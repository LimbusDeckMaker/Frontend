import { MAIN_KEYWORDS } from "@/lib/mainKeyword";
import FilterIconGroup from "./FilterIconGroup";

interface FilterMainKeywordsProps {
  /** 키워드 필터에 선택된 값 (options.keyword) */
  selected: string[];
  onToggle: (keyword: string) => void;
}

/** 7대 키워드 아이콘 — 아래 키워드 목록과 같은 선택값을 켜고 끈다 */
const FilterMainKeywords = ({ selected, onToggle }: FilterMainKeywordsProps) => (
  <FilterIconGroup
    items={MAIN_KEYWORDS.map((name) => ({
      name,
      imgSrc: `/assets/keyword/${name}.webp`,
    }))}
    selected={selected}
    onToggle={onToggle}
  />
);

export default FilterMainKeywords;
