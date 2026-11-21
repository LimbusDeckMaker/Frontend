"use client";

import { useState } from "react";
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
  buildSeasonValues,
  getSeasonRange,
  toggleValue,
} from "@/lib/dictionaryFilterRange";
import { cn } from "@/lib/utils";
import { Switch } from "@/ui/switch/Switch";
import FilterIconGroup from "../FilterIconGroup";
import FilterRange from "../FilterRange";
import FilterAccordion from "../FilterAccordion";
import FilterChips from "../FilterChips";
import FilterCheckbox from "../FilterCheckbox";
import FilterPanelHeader from "../FilterPanelHeader";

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

const GRADE_CELL_CLASS =
  "flex h-[24px] items-center justify-center rounded-[1px] border";
const cellStateClass = (isSelected: boolean) =>
  isSelected
    ? "border-primary-100/70 bg-primary-200/50"
    : "border-primary-200/50 bg-[#070402] hover:bg-primary-400";

/** E.G.O 도감 PC 필터 패널 (시안 기준, lg 이상). 모바일은 기존 EgoFilter 모달 사용 */
const EgoFilterPanel = () => {
  const options = useEgoFilterStore((state) => state.options);
  const setOptions = useEgoFilterStore((state) => state.setOptions);
  const resetOptions = useEgoFilterStore((state) => state.resetOptions);
  const getEngName = useGetEngName();
  // TODO(시안 확인 필요): 아래 3개는 백엔드 필드·스토어 옵션이 없어 UI만 구현 (API 연동 안 됨)
  // - 사용자원 ↔ 에고죄악 전환 스위치 (에고죄악 필터 필드 미정)
  // - 합불가 체크박스
  // - 5동기화 체크박스
  const [isSinMode, setIsSinMode] = useState(false);
  const [isUncombinable, setIsUncombinable] = useState(false);
  const [isSyncFive, setIsSyncFive] = useState(false);

  const handleToggle = (key: ArrayOptionKey, value: string) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) });

  // TODO(API 확인 필요): 시즌은 min~max 범위를 기존 season 배열 파라미터(연속 시즌 목록)로 변환해 전송 — 백엔드가 범위 파라미터를 지원하면 교체
  const handleCommitSeason = (min: number, max: number) =>
    setOptions({ ...options, season: buildSeasonValues(min, max) });

  const [seasonMin, seasonMax] = getSeasonRange(options.season);

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  const isAllGrades = options.grade.length === 0;

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[18px] text-primary-100">
      <FilterPanelHeader title="에고" onReset={resetOptions} />

      <FilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-[14px] text-primary-200">
          <span>사용자원</span>
          <Switch
            size="sm"
            className="[&>div]:!bg-[#070402]"
            checked={isSinMode}
            onChange={setIsSinMode}
            aria-label="사용자원 / 에고죄악 전환"
          />
          <span>에고죄악</span>
        </div>
        <FilterIconGroup
          items={resource.map((item) => ({
            name: item.name,
            imgSrc: `/assets/resource/${getEngName(item.name)}.webp`,
          }))}
          selected={options.resources}
          onToggle={(name) => handleToggle("resources", name)}
        />
      </div>

      {/* TODO(시안 확인 필요): 시안은 아이콘 4칸이나 에고 공격 유형은 3종 — 나머지 1칸 용도 확인 */}
      <div className="flex flex-col gap-4">
        <FilterIconGroup
          items={EGO_ATTACK_TYPES.map((name) => ({
            name,
            imgSrc: `/assets/attackType/${getEngName(name)}.webp`,
          }))}
          selected={options.types}
          onToggle={(name) => handleToggle("types", name)}
        />
        <FilterCheckbox
          label="합불가"
          checked={isUncombinable}
          onChange={setIsUncombinable}
        />
      </div>

      {/* 등급 — 아무것도 선택하지 않으면 전체. ALL은 선택 해제 */}
      <div className="grid grid-cols-3 gap-x-2.5 gap-y-2">
        {egoGrade.map(({ name }) => {
          const isSelected = options.grade.includes(name);
          return (
            <button
              key={name}
              type="button"
              aria-label={`등급 ${name}`}
              aria-pressed={isSelected}
              onClick={() => handleToggle("grade", name)}
              className={cn(GRADE_CELL_CLASS, cellStateClass(isSelected))}
            >
              <Image
                src={`/assets/common/${name}.webp`}
                alt=""
                width={62}
                height={22}
                unoptimized
                className="h-full w-auto object-contain"
              />
            </button>
          );
        })}
        <button
          type="button"
          aria-label="등급 전체"
          aria-pressed={isAllGrades}
          onClick={() => setOptions({ ...options, grade: [] })}
          className={cn(
            GRADE_CELL_CLASS,
            "text-[14px]",
            cellStateClass(isAllGrades)
          )}
        >
          ALL
        </button>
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
          title="가중치"
          {...WEIGHT_RANGE}
          min={options.minWeight}
          max={options.maxWeight}
          onCommit={(min, max) =>
            setOptions({ ...options, minWeight: min, maxWeight: max })
          }
        />
        <FilterCheckbox
          label="5동기화"
          checked={isSyncFive}
          onChange={setIsSyncFive}
        />
      </div>

      <div className="flex flex-col gap-6">
        <FilterAccordion
          title="키워드"
          options={KEYWORD_NAMES}
          selected={options.keyword}
          onToggle={(value) => handleToggle("keyword", value)}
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
