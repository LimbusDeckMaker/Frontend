"use client";

import { useState } from "react";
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
  SPEED_MAX,
  SPEED_MIN,
  WEIGHT_MAX,
  WEIGHT_MIN,
  buildSeasonValues,
  getSeasonRange,
  toggleValue,
} from "@/lib/identityFilterRange";
import { cn } from "@/lib/utils";
import Image from "next/image";
import IdentityFilterIconGroup from "./IdentityFilterIconGroup";
import IdentityFilterRange from "./IdentityFilterRange";
import IdentityFilterAccordion from "./IdentityFilterAccordion";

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
    options[key].map((value) => ({ key, value }))
  );

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[18px] text-primary-100">
      <div className="flex items-end justify-between">
        <span className="text-[30px] leading-none">인격</span>
        <button
          type="button"
          onClick={resetOptions}
          className="text-[14px] text-primary-200 hover:text-primary-100"
        >
          필터초기화
        </button>
      </div>

      <IdentityFilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />
      <IdentityFilterIconGroup
        items={resource.map((item) => ({
          name: item.name,
          imgSrc: `/assets/resource/${getEngName(item.name)}.webp`,
        }))}
        selected={options.resources}
        onToggle={(name) => handleToggle("resources", name)}
      />
      {/* TODO(시안 확인 필요): 시안은 아이콘 8칸(2행×4)이나 공격 유형 데이터는 6종 — 나머지 2칸 용도 확인 */}
      <div className="flex flex-col gap-4">
        <IdentityFilterIconGroup
          items={attackType.map((item) => ({
            name: item.name,
            imgSrc: `/assets/attackType/${getEngName(item.name)}.webp`,
          }))}
          selected={options.types}
          onToggle={(name) => handleToggle("types", name)}
        />
        <label className="flex items-center justify-end gap-1.5 text-[14px] text-primary-200">
          <input
            type="checkbox"
            checked={isCombinable}
            onChange={(e) => setIsCombinable(e.target.checked)}
            className="size-3 accent-primary-200"
          />
          합가능
        </label>
      </div>

      <div className="flex flex-col gap-3">
        <IdentityFilterRange
          title="시즌"
          lo={SEASON_MIN}
          hi={SEASON_MAX}
          min={seasonMin}
          max={seasonMax}
          onCommit={handleCommitSeason}
        />
        <IdentityFilterRange
          title="속도"
          lo={SPEED_MIN}
          hi={SPEED_MAX}
          min={options.minSpeed}
          max={options.maxSpeed}
          onCommit={(min, max) =>
            handleCommitRange("minSpeed", "maxSpeed", min, max)
          }
        />
        <IdentityFilterRange
          title="가중치"
          lo={WEIGHT_MIN}
          hi={WEIGHT_MAX}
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
        <IdentityFilterAccordion
          title="키워드"
          options={KEYWORD_NAMES}
          selected={options.keyword}
          onToggle={(value) => handleToggle("keyword", value)}
        />
        <IdentityFilterAccordion
          title="소속"
          options={AFFILIATION_NAMES}
          selected={options.affiliation}
          onToggle={(value) => handleToggle("affiliation", value)}
        />
        <IdentityFilterAccordion
          title="그 외 효과"
          options={ETC_KEYWORD_NAMES}
          selected={options.etcKeyword}
          onToggle={(value) => handleToggle("etcKeyword", value)}
        />
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2 text-[14px]">
          {chips.map((chip) => (
            <span
              key={`${chip.key}:${chip.value}`}
              className="flex h-[33px] items-center gap-2 bg-[#070402] px-2"
            >
              {chip.value}
              <button
                type="button"
                aria-label={`${chip.value} 선택 해제`}
                onClick={() => handleToggle(chip.key, chip.value)}
                className="text-primary-200 hover:text-primary-100"
              >
                X
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default IdentityFilterPanel;
