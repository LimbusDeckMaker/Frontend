"use client";

import { useState } from "react";
import Image from "next/image";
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
  buildSeasonValues,
  getSeasonRange,
  toggleValue,
} from "@/lib/dictionaryFilterRange";
import { cn } from "@/lib/utils";
import FilterIconGroup from "../FilterIconGroup";
import FilterRange from "../FilterRange";
import FilterAccordion from "../FilterAccordion";
import FilterChips from "../FilterChips";
import FilterCheckbox from "../FilterCheckbox";
import FilterPanelHeader from "../FilterPanelHeader";

const SEASON_RANGE = { lo: SEASON_MIN, hi: SEASON_MAX };
const SPEED_RANGE = { lo: 1, hi: 9 };
const WEIGHT_RANGE = { lo: 1, hi: 9 };
const GRADES = ["1", "2", "3"];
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
  // TODO(시안 확인 필요): "합가능" 필터는 백엔드 필드·스토어 옵션이 없어 UI만 구현 (API 연동 안 됨)
  const [isCombinable, setIsCombinable] = useState(false);

  const handleToggle = (key: ArrayOptionKey, value: string) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) });

  const handleCommitRange = (
    minKey: "minSpeed" | "minWeight",
    maxKey: "maxSpeed" | "maxWeight",
    min: number,
    max: number
  ) => setOptions({ ...options, [minKey]: min, [maxKey]: max });

  // TODO(API 확인 필요): 시즌은 min~max 범위를 기존 season 배열 파라미터(연속 시즌 목록)로 변환해 전송 — 백엔드가 범위 파라미터를 지원하면 교체
  const handleCommitSeason = (min: number, max: number) =>
    setOptions({ ...options, season: buildSeasonValues(min, max) });

  const [seasonMin, seasonMax] = getSeasonRange(options.season);

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[18px] text-primary-100">
      <FilterPanelHeader title="인격" onReset={resetOptions} />

      <FilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />
      <FilterIconGroup
        items={resource.map((item) => ({
          name: item.name,
          imgSrc: `/assets/resource/${getEngName(item.name)}.webp`,
        }))}
        selected={options.resources}
        onToggle={(name) => handleToggle("resources", name)}
      />
      {/* TODO(시안 확인 필요): 시안은 아이콘 8칸(2행×4)이나 공격 유형 데이터는 6종 — 나머지 2칸 용도 확인 */}
      <div className="flex flex-col gap-4">
        <FilterIconGroup
          items={attackType.map((item) => ({
            name: item.name,
            imgSrc: `/assets/attackType/${getEngName(item.name)}.webp`,
          }))}
          selected={options.types}
          onToggle={(name) => handleToggle("types", name)}
        />
        <FilterCheckbox
          label="합가능"
          checked={isCombinable}
          onChange={setIsCombinable}
        />
      </div>

      <div className="flex flex-col gap-3">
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

      <div className="flex flex-col gap-3">
        <span>등급</span>
        <div className="grid grid-cols-3 gap-2.5">
          {GRADES.map((grade) => {
            const isSelected = options.grade.includes(grade);
            return (
              <button
                key={grade}
                type="button"
                aria-label={`등급 ${grade}`}
                aria-pressed={isSelected}
                onClick={() => handleToggle("grade", grade)}
                className={cn(
                  "flex h-[30px] items-center justify-center rounded-[1px] border",
                  isSelected
                    ? "border-primary-100/70 bg-primary-200/50"
                    : "border-primary-200/50 bg-[#070402] hover:bg-primary-400"
                )}
              >
                <Image
                  src={`/assets/common/${grade}.webp`}
                  alt=""
                  width={40}
                  height={22}
                  unoptimized
                  className="h-[20px] w-auto object-contain"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <FilterAccordion
          title="키워드"
          options={KEYWORD_NAMES}
          selected={options.keyword}
          onToggle={(value) => handleToggle("keyword", value)}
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
