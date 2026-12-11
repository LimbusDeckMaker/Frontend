"use client";

import Image from "next/image";
import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";
import keyword from "@/constants/keyword.json";
import etcKeyword from "@/constants/etcKeyword.json";
import useGetEngName from "@/hooks/useGetEngName";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import { toggleValue } from "@/lib/dictionaryFilterRange";
import { cn } from "@/lib/utils";
import { Switch } from "@/ui/switch/Switch";
import FilterIconGroup from "../FilterIconGroup";
import FilterAccordion from "../FilterAccordion";
import FilterChips from "../FilterChips";
import FilterPanelHeader from "../FilterPanelHeader";

const GRADES = ["1", "2", "3"];
const KEYWORD_NAMES = keyword.map((item) => item.name);
const ETC_KEYWORD_NAMES = etcKeyword.map((item) => item.name);

type ArrayOptionKey = "sinner" | "resources" | "grade" | "keyword" | "etcKeyword";
type ActiveCond = "공명" | "보유";

const CHIP_SOURCES: ArrayOptionKey[] = ["keyword", "etcKeyword"];

/** 패시브 도감 PC 필터 패널 (시안 기준, lg 이상). 모바일은 기존 PassiveFilter 모달 사용 */
const PassiveFilterPanel = () => {
  const options = usePassiveFilterStore((state) => state.options);
  const setOptions = usePassiveFilterStore((state) => state.setOptions);
  const resetOptions = usePassiveFilterStore((state) => state.resetOptions);
  const getEngName = useGetEngName();

  const handleToggle = (key: ArrayOptionKey, value: string) =>
    setOptions({ ...options, [key]: toggleValue(options[key], value) });

  // 라벨 클릭: 선택 ↔ 해제(전체). 스위치: 공명 ↔ 보유 전환
  // TODO(시안 확인 필요): 시안은 2단 스위치라 "전체"(미선택) 상태 표현이 없음 — 현재는 두 라벨 모두 흐리게 + 스위치 공명 쪽
  // activeConds는 string[] (모바일 필터는 다중 선택) — 패널은 단일 선택으로 다룬다
  const isActiveCond = (value: ActiveCond) =>
    options.activeConds.includes(value);

  const handleActiveCond = (value: ActiveCond) =>
    setOptions({
      ...options,
      activeConds: isActiveCond(value) ? [] : [value],
    });

  const chips = CHIP_SOURCES.flatMap((key) =>
    options[key].map((value) => ({ group: key, value }))
  );

  const activeCondLabelClass = (value: ActiveCond) =>
    isActiveCond(value)
      ? "text-primary-100"
      : "text-primary-200 hover:text-primary-100";

  return (
    <div className="flex w-full flex-col gap-10 font-pretendard-regular text-[18px] text-primary-100">
      <FilterPanelHeader title="패시브" onReset={resetOptions} />

      <FilterIconGroup
        items={sinners.map((item, index) => ({
          name: item.name,
          imgSrc: `/assets/profile/logo/${index + 1}.webp`,
        }))}
        selected={options.sinner}
        onToggle={(name) => handleToggle("sinner", name)}
      />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-center gap-2 text-[14px]">
          <button
            type="button"
            aria-pressed={isActiveCond("공명")}
            onClick={() => handleActiveCond("공명")}
            className={activeCondLabelClass("공명")}
          >
            공명
          </button>
          <Switch
            size="sm"
            checked={isActiveCond("보유")}
            onChange={(checked) =>
              setOptions({ ...options, activeConds: [checked ? "보유" : "공명"] })
            }
            aria-label="공명 / 보유 전환"
          />
          <button
            type="button"
            aria-pressed={isActiveCond("보유")}
            onClick={() => handleActiveCond("보유")}
            className={activeCondLabelClass("보유")}
          >
            보유
          </button>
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
