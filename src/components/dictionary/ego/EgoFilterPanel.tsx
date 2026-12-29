"use client";

import Image from "next/image";
import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";
import keyword from "@/constants/keyword.json";
import egoGrade from "@/constants/egoGrade.json";
import egoEtcKeyword from "@/constants/egoEtcKeyword.json";
import useGetEngName from "@/hooks/useGetEngName";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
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
import FilterCheckbox from "../FilterCheckbox";
import FilterPanelHeader from "../FilterPanelHeader";
import FilterSwitchRow from "../FilterSwitchRow";
import FilterMainKeywords from "../FilterMainKeywords";
import { ATTACK_LEVEL_ITEM } from "../attackLevelItems";

const SEASON_RANGE = { lo: SEASON_MIN, hi: SEASON_MAX };
const WEIGHT_RANGE = { lo: 1, hi: 7 };
const EGO_ATTACK_TYPES = ["참격", "관통", "타격"];
const KEYWORD_NAMES = keyword.map((item) => item.name);
const ETC_KEYWORD_NAMES = egoEtcKeyword.map((item) => item.name);

type ArrayOptionKey =
  | "sinner"
  | "resources"
  | "types"
  | "grade"
  | "keyword"
  | "etcKeyword";

const CHIP_SOURCES: ArrayOptionKey[] = ["keyword", "etcKeyword"];

/** 등급 체크 셀 — 체크박스가 왼쪽, 이미지(200×75)·ALL 라벨이 오른쪽 */
const GRADE_CELL_CLASS = "justify-start gap-[7px] lg:gap-[2px]";

/** E.G.O 도감 필터 패널 (시안 기준) — PC는 목록 옆, 모바일은 전체 화면 필터 모달 */
const EgoFilterPanel = () => {
  const options = useEgoFilterStore((state) => state.options);
  const setOptions = useEgoFilterStore((state) => state.setOptions);
  const resetOptions = useEgoFilterStore((state) => state.resetOptions);
  const getEngName = useGetEngName();
  // identity_def_skill 의 type도 합가능불가 스킬의 경우 변경 필요. ex) 방어 -> 합가능방어

  const handleToggle = (key: ArrayOptionKey, value: string, source?: FilterSource) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) }, source);

  // 시즌은 minSeason·maxSeason(포함 범위)으로 전송 — 1~8(전체)은 파라미터를 보내지 않음
  const handleCommitSeason = (min: number, max: number) =>
    setOptions({ ...options, ...buildSeasonBounds(min, max) });

  const [seasonMin, seasonMax] = getSeasonRange(options);

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  const isAllGrades = options.grade.length === 0;

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[21px] leading-[27px] text-primary-100">
      <FilterPanelHeader
        title="에고"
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
        <FilterSwitchRow
          leftLabel="사용자원"
          rightLabel="에고죄악"
          checked={options.resourceBy === "sin"}
          onChange={(isSin) =>
            setOptions({ ...options, resourceBy: isSin ? "sin" : "cost" })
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

      <div className="flex flex-col gap-[29px] lg:gap-[9px]">
        <FilterIconGroup
          items={[
            ATTACK_LEVEL_ITEM,
            ...EGO_ATTACK_TYPES.map((name) => ({
              name,
              imgSrc: `/assets/attackType/${getEngName(name)}.webp`,
            })),
          ]}
          selected={options.types}
          onToggle={(name) => handleToggle("types", name)}
        />
        <FilterCheckbox
          label="합불가"
          checked={options.unclashable}
          onChange={(unclashable) => setOptions({ ...options, unclashable })}
        />
      </div>

      {/* 등급 — 아무것도 선택하지 않으면 전체(ALL). 셀마다 체크박스 + 등급 이미지 */}
      <div className="mt-1 grid grid-cols-3 gap-x-[3px] gap-y-5 lg:mt-0 lg:gap-y-2.5">
        {egoGrade.map(({ name }) => (
          <FilterCheckbox
            key={name}
            label={
              <Image
                src={`/assets/common/${name}.webp`}
                alt={name}
                width={200}
                height={75}
                unoptimized
                className="h-[30px] w-auto lg:h-[18px]"
              />
            }
            checked={options.grade.includes(name)}
            onChange={() => handleToggle("grade", name)}
            className={GRADE_CELL_CLASS}
          />
        ))}
        <FilterCheckbox
          label={
            <span className="w-20 text-center font-pretendard-bold leading-[30px] lg:w-12 lg:leading-[18px]">
              ALL
            </span>
          }
          checked={isAllGrades}
          onChange={() => setOptions({ ...options, grade: [] })}
          className={GRADE_CELL_CLASS}
        />
      </div>

      <div className="flex flex-col gap-[35px] lg:gap-2">
        <div className="flex flex-col gap-[25px] lg:gap-[15px]">
          <FilterRange
            title="시즌"
            {...SEASON_RANGE}
            min={seasonMin}
            max={seasonMax}
            onCommit={handleCommitSeason}
          />
          <FilterRange
            title="가중치"
            {...WEIGHT_RANGE}
            min={options.minWeight}
            max={options.maxWeight}
            onCommit={(min, max) =>
              setOptions({ ...options, minWeight: min, maxWeight: max })
            }
          />
        </div>
        <FilterCheckbox
          label="5동기화"
          checked={options.hasSync5}
          onChange={(hasSync5) => setOptions({ ...options, hasSync5 })}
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

export default EgoFilterPanel;
