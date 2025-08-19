"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import useGetEngName from "@/hooks/useGetEngName";
import { CardData } from "./DeckBuildingWrap";

export interface PassiveData {
  skillName: string;
  resource: string;
  resourceNum: number;
  activeCond: string;
  effect?: string;
  skillType: string;
}

export default function DeckBuildingPassive({
  passives, // SUPPORT_PASSIVE: [ [..Lv1..], [..Lv2..] ]
  lineupPassives, // PASSIVE:        [ [..Lv1..], [..Lv2..] ]
  cards,
}: {
  passives: PassiveData[][];
  lineupPassives: PassiveData[][];
  cards: CardData[];
}) {
  const getEngName = useGetEngName();
  const resourcesImg = ["분노", "색욕", "나태", "탐식", "오만", "우울", "질투"];

  // ⬇️ 현재 표시할 레벨 (0: Lv1, 1: Lv2)
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const toggleLevel = () => setLevelIdx((prev) => (prev === 0 ? 1 : 0));

  // 편성된 카드들의 자원 합계
  const resourceTotals = cards
    .filter((card) => card.useCase === "편성")
    .reduce((acc: number[], card) => {
      card.resources.forEach((num, idx) => {
        acc[idx] = (acc[idx] || 0) + num;
      });
      return acc;
    }, []);

  const renderList = (list: PassiveData[]) => {
    if (!list || list.length === 0) {
      return (
        <div className="flex justify-center items-center text-gray-500">
          등록된 패시브가 없습니다.
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1 sm:gap-2 md:gap-3 bg-primary-400 text-white p-1 sm:p-2 md:p-3 rounded-lg">
        {list.map((p, idx) => {
          const resIdx = resourcesImg.findIndex((r) => r === p.resource);
          const total = resIdx >= 0 ? resourceTotals[resIdx] ?? 0 : 0;
          const colorClass =
            total >= p.resourceNum ? "text-light-blue-200" : "text-red-300";
          const resourceEngName = getEngName(p.resource);

          return (
            <div
              key={`${p.skillName}-${idx}`}
              className="border border-primary-200 p-1 sm:p-2 md:p-3 flex justify-between items-center gap-1 sm:gap-2 md:gap-3"
            >
              <div className="text-sm sm:text-base md:text-lg lg:text-xl font-sansLight flex-1 min-w-0 truncate">
                {p.skillName}
              </div>
              <div className="flex items-center justify-center gap-2 font-sansLight">
                <Image
                  src={`/assets/resource/${resourceEngName}.webp`}
                  alt={resourceEngName}
                  className="inline-block w-auto h-6"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                />
                <span
                  className={`m-0 leading-none text-xs sm:text-sm md:text-base ${colorClass}`}
                >
                  {total} / {p.resourceNum}
                </span>
                <span className="m-0 leading-none text-xs sm:text-sm md:text-base">
                  {p.activeCond}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // 현재 레벨에 해당하는 리스트
  const lineupLv = lineupPassives?.[levelIdx] ?? [];
  const supportLv = passives?.[levelIdx] ?? [];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 md:gap-6">
      {/* 상단 타이틀 + 레벨 토글 버튼 */}
      <div className="flex items-center justify-between">
        <div className="text-primary-100 text-lg sm:text-xl md:text-2xl lg:text-3xl">
          패시브{" "}
          <span className="text-primary-200 text-base sm:text-lg">
            (Lv{levelIdx + 1})
          </span>
        </div>

        {/* ⬇️ 요청하신 버튼 그대로 사용: 클릭 시 Lv1↔Lv2 토글 */}
        <Button
          className="min-w-[80px] flex gap-2 items-center bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white hover:bg-primary-300 rounded"
          placeholder={undefined}
          onClick={toggleLevel}
        >
          <span className="pt-1 whitespace-nowrap">동기화</span>
          {levelIdx === 1 ? (
            <FaCheckCircle className="text-primary-200" />
          ) : (
            <FaRegCircle className="text-primary-200" />
          )}
        </Button>
      </div>

      {/* 편성 PASSIVE (선택 레벨) */}
      <div>
        <div className="text-primary-200 text-base sm:text-lg mb-2">
          패시브(편성) - Lv{levelIdx + 1}
        </div>
        {renderList(lineupLv)}
      </div>

      {/* 서포트 PASSIVE (선택 레벨) */}
      <div>
        <div className="text-primary-200 text-base sm:text-lg mb-2">
          패시브(서포트) - Lv{levelIdx + 1}
        </div>
        {renderList(supportLv)}
      </div>
    </div>
  );
}
