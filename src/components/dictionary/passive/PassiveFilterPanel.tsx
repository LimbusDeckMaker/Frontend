"use client";

import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";
import keyword from "@/constants/keyword.json";
import etcKeyword from "@/constants/etcKeyword.json";
import useGetEngName from "@/hooks/useGetEngName";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import {
  SEASON_MAX,
  SEASON_MIN,
  buildSeasonBounds,
  getSeasonRange,
  toggleValue,
} from "@/lib/dictionaryFilterRange";
import FilterIconGroup from "../FilterIconGroup";
import type { FilterSource } from "@/lib/analytics";
import FilterRange from "../FilterRange";
import FilterAccordion from "../FilterAccordion";
import FilterChips from "../FilterChips";
import FilterGradeButtons from "../FilterGradeButtons";
import FilterPanelHeader from "../FilterPanelHeader";
import FilterSwitchRow from "../FilterSwitchRow";
import FilterMainKeywords from "../FilterMainKeywords";

const SEASON_RANGE = { lo: SEASON_MIN, hi: SEASON_MAX };
const KEYWORD_NAMES = keyword.map((item) => item.name);
const ETC_KEYWORD_NAMES = etcKeyword.map((item) => item.name);

type ArrayOptionKey = "sinner" | "resources" | "grade" | "keyword" | "etcKeyword";

const CHIP_SOURCES: ArrayOptionKey[] = ["keyword", "etcKeyword"];

/** 패시브(서포트) 도감 필터 패널 (시안 기준) — PC는 목록 옆, 모바일은 전체 화면 필터 모달 */
const PassiveFilterPanel = () => {
  const options = usePassiveFilterStore((state) => state.options);
  const setOptions = usePassiveFilterStore((state) => state.setOptions);
  const resetOptions = usePassiveFilterStore((state) => state.resetOptions);
  const getEngName = useGetEngName();
  const handleToggle = (key: ArrayOptionKey, value: string, source?: FilterSource) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) }, source);

  // 시즌은 minSeason·maxSeason(포함 범위)으로 전송 — 1~8(전체)은 파라미터를 보내지 않음
  const handleCommitSeason = (min: number, max: number) =>
    setOptions({ ...options, ...buildSeasonBounds(min, max) });

  const [seasonMin, seasonMax] = getSeasonRange(options);

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[21px] leading-[27px] text-primary-100">
      <FilterPanelHeader
        title="서포트"
        onReset={resetOptions}
        className="-mb-0.5 pt-px [&>button]:text-[21px] [&_span]:text-[21px] lg:mb-0 lg:pb-[8px] lg:pt-[5px] lg:[&_span]:text-[36px]"
      />

      <FilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />

      <FilterMainKeywords
        selected={options.keyword}
        onToggle={(name) => handleToggle("keyword", name, "icon")}
      />

      <div className="flex flex-col gap-10 lg:gap-[19px]">
        {/* activeConds는 string[]이지만 패널은 단일 선택. 미선택(전체)이면 두 라벨 모두 흐리게
            TODO(시안 확인 필요): 시안은 2단 스위치라 "전체"(미선택) 상태 표현이 없음 */}
        <FilterSwitchRow
          leftLabel="공명"
          rightLabel="보유"
          checked={options.activeConds.includes("보유")}
          isUnset={options.activeConds.length === 0}
          onChange={(isOwned) =>
            setOptions({ ...options, activeConds: [isOwned ? "보유" : "공명"] })
          }
        />
        <FilterIconGroup
          items={resource.map((item) => ({
            name: item.name,
            imgSrc: `/assets/resource/${getEngName(item.name)}.webp`,
          }))}
          selected={options.resources}
          onToggle={(name) => handleToggle("resources", name)}
        />
      </div>

      {/* 시안 순서: PC는 등급 → 시즌, 모바일은 시즌 → 등급 */}
      <div className="mt-1 flex flex-col-reverse gap-11 lg:mt-0 lg:flex-col lg:gap-10">
        <FilterGradeButtons
          selected={options.grade}
          onToggle={(grade) => handleToggle("grade", grade)}
        />
        <FilterRange
          title="시즌"
          {...SEASON_RANGE}
          min={seasonMin}
          max={seasonMax}
          onCommit={handleCommitSeason}
        />
      </div>

      <div className="flex flex-col gap-[42px] lg:gap-10">
        <FilterAccordion
          title="키워드"
          options={KEYWORD_NAMES}
          selected={options.keyword}
          onToggle={(value) => handleToggle("keyword", value, "dropdown")}
        />
        <FilterAccordion
          title="그 외 효과"
          options={ETC_KEYWORD_NAMES}
          selected={options.etcKeyword}
          onToggle={(value) => handleToggle("etcKeyword", value)}
        />
      </div>

      <FilterChips
        chips={chips}
        onRemove={(chip) => handleToggle(chip.group as ArrayOptionKey, chip.value)}
      />
    </div>
  );
};

export default PassiveFilterPanel;
