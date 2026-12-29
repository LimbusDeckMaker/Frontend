"use client";

import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";
import attackType from "@/constants/attackType.json";
import keyword from "@/constants/keyword.json";
import affiliation from "@/constants/affiliation.json";
import etcKeyword from "@/constants/etcKeyword.json";
import useGetEngName from "@/hooks/useGetEngName";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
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
import FilterToggle from "../FilterToggle";
import FilterMainKeywords from "../FilterMainKeywords";
import {
  CLASHABLE_ICON_TYPES,
  getSelectedAttackTypes,
  setClashable,
  toggleAttackType,
} from "@/lib/clashableTypes";
import FilterGradeButtons from "../FilterGradeButtons";
import {
  ATTACK_LEVEL_ITEM,
  DEFENSE_LEVEL_ITEM,
} from "../attackLevelItems";

const SEASON_RANGE = { lo: SEASON_MIN, hi: SEASON_MAX };
const SPEED_RANGE = { lo: 1, hi: 9 };
const WEIGHT_RANGE = { lo: 1, hi: 9 };
/** 공격 유형 앞 3종(참격·관통·타격)이 첫 줄, 나머지(방어·회피·반격)가 둘째 줄 */
const ATTACK_ROW_SIZE = 3;
const KEYWORD_NAMES = keyword.map((item) => item.name);
const AFFILIATION_NAMES = affiliation.map((item) => item.value);
const ETC_KEYWORD_NAMES = etcKeyword.map((item) => item.name);

type ArrayOptionKey =
  | "sinner"
  | "resources"
  | "types"
  | "grade"
  | "keyword"
  | "affiliation"
  | "etcKeyword";

const CHIP_SOURCES: ArrayOptionKey[] = ["keyword", "affiliation", "etcKeyword"];

/** 인격 도감 PC 필터 패널 (시안 기준, lg 이상). 모바일은 기존 IdentityFilter 모달 사용 */
const IdentityFilterPanel = () => {
  const options = useIdentityFilterStore((state) => state.options);
  const setOptions = useIdentityFilterStore((state) => state.setOptions);
  const resetOptions = useIdentityFilterStore((state) => state.resetOptions);
  const getEngName = useGetEngName();
  // 3동기화 일러스트·합가능 체크는 쿼리에 반영되지 않는 표시 설정이라 options 밖 스토어 값으로 둔다
  const isSync3Illust = useIdentityFilterStore((state) => state.isSync3Illust);
  const setIsSync3Illust = useIdentityFilterStore((state) => state.setIsSync3Illust);
  const isClashable = useIdentityFilterStore((state) => state.isClashable);
  const setIsClashable = useIdentityFilterStore((state) => state.setIsClashable);

  // 공격 유형 아이콘 선택(types·clashableTypes)과 합가능 체크를 한 번에 다루는 상태
  const attackFilter = {
    clashable: isClashable,
    types: options.types,
    clashableTypes: options.clashableTypes,
  };
  const applyAttackFilter = (next: typeof attackFilter) => {
    setIsClashable(next.clashable);
    setOptions({
      ...options,
      types: next.types,
      clashableTypes: next.clashableTypes,
    });
  };

  const handleToggle = (key: ArrayOptionKey, value: string, source?: FilterSource) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) }, source);

  const handleCommitRange = (
    minKey: "minSpeed" | "minWeight",
    maxKey: "maxSpeed" | "maxWeight",
    min: number,
    max: number
  ) => setOptions({ ...options, [minKey]: min, [maxKey]: max });

  // 시즌은 minSeason·maxSeason(포함 범위)으로 전송 — 1~8(전체)은 파라미터를 보내지 않음
  const handleCommitSeason = (min: number, max: number) =>
    setOptions({ ...options, ...buildSeasonBounds(min, max) });

  const [seasonMin, seasonMax] = getSeasonRange(options);

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[21px] leading-[27px] text-primary-100">
      {/* 시안 실측 — 모바일: 제목·필터초기화 21px / PC(lg): 제목 36px, 헤더~첫 아이콘 간격 89px(gap-10 + pb) */}
      <FilterPanelHeader
        title="인격"
        onReset={resetOptions}
        className="pt-px -mb-0.5 [&>button]:text-[21px] [&_span]:text-[21px] lg:mb-0 lg:pb-[8px] lg:pt-[5px] lg:[&_span]:text-[36px]"
      />

      <FilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />
      <FilterToggle
        label="3동기화 일러스트"
        checked={isSync3Illust}
        onChange={setIsSync3Illust}
      />
      <FilterMainKeywords
        selected={options.keyword}
        onToggle={(name) => handleToggle("keyword", name, "icon")}
      />
      <FilterIconGroup
        items={resource.map((item) => ({
          name: item.name,
          imgSrc: `/assets/resource/${getEngName(item.name)}.webp`,
        }))}
        selected={options.resources}
        onToggle={(name) => handleToggle("resources", name)}
      />
      {/* 시안 아이콘 8칸(2행×4: 공격 레벨·참격·관통·타격 / 방어 레벨·방어·회피·반격).
          TODO(시안 확인 필요): 시안 아이콘은 갈색 틴트(회피·반격은 컬러 헥사 프레임)인데 현재 에셋(public/assets/attackType)은 흰색 단색 → 에셋 교체 필요 */}
      <div className="flex flex-col gap-[29px] lg:gap-2">
        <FilterIconGroup
          items={(() => {
            const typeItems = attackType.map((item) => ({
              name: item.name,
              imgSrc: `/assets/attackType/${
                isClashable && CLASHABLE_ICON_TYPES.includes(item.name)
                  ? "Clashable"
                  : ""
              }${getEngName(item.name)}.webp`,
            }));
            return [
              ATTACK_LEVEL_ITEM,
              ...typeItems.slice(0, ATTACK_ROW_SIZE),
              DEFENSE_LEVEL_ITEM,
              ...typeItems.slice(ATTACK_ROW_SIZE),
            ];
          })()}
          selected={getSelectedAttackTypes(attackFilter)}
          onToggle={(name) => applyAttackFilter(toggleAttackType(attackFilter, name))}
        />
        <FilterCheckbox
          label="합가능"
          checked={isClashable}
          onChange={(clashable) =>
            applyAttackFilter(setClashable(attackFilter, clashable))
          }
        />
      </div>

      <div className="flex flex-col gap-[25px] lg:gap-[15px]">
        <FilterRange
          title="시즌"
          {...SEASON_RANGE}
          min={seasonMin}
          max={seasonMax}
          onCommit={handleCommitSeason}
        />
        <FilterRange
          title="속도"
          {...SPEED_RANGE}
          min={options.minSpeed}
          max={options.maxSpeed}
          onCommit={(min, max) =>
            handleCommitRange("minSpeed", "maxSpeed", min, max)
          }
        />
        <FilterRange
          title="가중치"
          {...WEIGHT_RANGE}
          min={options.minWeight}
          max={options.maxWeight}
          onCommit={(min, max) =>
            handleCommitRange("minWeight", "maxWeight", min, max)
          }
        />
      </div>

      <div className="mt-1 lg:mt-0">
        <FilterGradeButtons
          selected={options.grade}
          onToggle={(grade) => handleToggle("grade", grade)}
        />
      </div>

      <div className="mt-[2px] flex flex-col gap-[42px] lg:mt-[5px] lg:gap-10">
        <FilterAccordion
          title="키워드"
          options={KEYWORD_NAMES}
          selected={options.keyword}
          onToggle={(value) => handleToggle("keyword", value, "dropdown")}
        />
        <FilterAccordion
          title="소속"
          options={AFFILIATION_NAMES}
          selected={options.affiliation}
          onToggle={(value) => handleToggle("affiliation", value)}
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

export default IdentityFilterPanel;
