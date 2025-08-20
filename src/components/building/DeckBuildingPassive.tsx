"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import useGetEngName from "@/hooks/useGetEngName";
import { CardData } from "./DeckBuildingWrap";

export interface PassiveData {
  sinnerName: string;
  skillName: string;
  resource: string;
  resourceNum: number;
  activeCond: string;
  effect?: string;
  skillType: string;
}

export default function DeckBuildingPassive({
  supportPassives, // SUPPORT_PASSIVE: [ [..Lv1..], [..Lv2..] ]
  passives, // PASSIVE:        [ [..Lv1..], [..Lv2..] ]
  cards,
}: {
  supportPassives: PassiveData[][];
  passives: PassiveData[][];
  cards: CardData[];
}) {
  const getEngName = useGetEngName();
  const resourcesImg = ["분노", "색욕", "나태", "탐식", "오만", "우울", "질투"];

  const [levelIdxLineup, setLevelIdxLineup] = useState<number>(0);
  const [levelIdxSupport, setLevelIdxSupport] = useState<number>(0);
  const toggleLineupLevel = () =>
    setLevelIdxLineup((prev) => (prev === 0 ? 1 : 0));
  const toggleSupportLevel = () =>
    setLevelIdxSupport((prev) => (prev === 0 ? 1 : 0));

  const lineupLv = passives?.[levelIdxLineup] ?? [];
  const supportLv = supportPassives?.[levelIdxSupport] ?? [];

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
        <div className="flex justify-center items-center font-sansLight text-primary-500">
          등록된 패시브가 없습니다.
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1 sm:gap-2 md:gap-3 text-primary-100 rounded-lg">
        {list.map((p, idx) => {
          const resIdx = resourcesImg.findIndex((r) => r === p.resource);
          const total = resIdx >= 0 ? resourceTotals[resIdx] ?? 0 : 0;
          const colorClass =
            total >= p.resourceNum ? "text-light-blue-200" : "text-red-300";
          const resourceEngName = getEngName(p.resource);
          const sinnerEngName = getEngName(p.sinnerName); // ✅ 추가

          return (
            <div
              key={`${p.skillName}-${idx}`}
              className="bg-primary-400 px-2 flex justify-between items-center gap-1 sm:gap-2 md:gap-3 rounded-full"
            >
              {/* 좌측: 로고 + 스킬명 */}
              <div className="text-sm sm:text-base md:text-lg lg:text-xl font-sansLight flex-1 min-w-0 truncate flex items-center gap-2">
                <Image
                  src={`/assets/profile/logo/${sinnerEngName}.webp`}
                  alt={p.sinnerName}
                  className="inline-block w-5 h-5 sm:w-6 sm:h-6 rounded-full"
                  width={64}
                  height={64}
                  quality={10}
                  loading="lazy"
                />
                <span className="truncate">{p.skillName}</span>
              </div>

              {/* 우측: 자원 아이콘 + 수치 + 발동 조건 */}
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

  return (
    <div className="flex flex-col md:flex-row gap-4 sm:gap-5 md:gap-6">
      {/* 편성 PASSIVE */}
      <div className="w-full bg-primary-300 p-3 rounded-2xl">
        <div className="flex items-center justify-between md:mb-2">
          <div className="text-primary-100 p-1 text-lg sm:text-xl ">패시브</div>
          <div
            className="cursor-pointer bg-transparent min-w-[80px] flex gap-2 items-center px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-primary-200"
            onClick={toggleLineupLevel}
          >
            <span className="pt-1 whitespace-nowrap">4동기화</span>
            {levelIdxLineup === 1 ? (
              <FaCheckCircle className="text-primary-200" />
            ) : (
              <FaRegCircle className="text-primary-200" />
            )}
          </div>
        </div>
        {renderList(lineupLv)}
      </div>

      {/* 서포트 PASSIVE */}
      <div className="w-full bg-primary-300 p-3 rounded-2xl">
        <div className="flex items-center justify-between md:mb-2">
          <div className="text-primary-100 p-1 text-lg sm:text-xl ">
            서포트 패시브
          </div>
          <div
            className="cursor-pointer bg-transparent min-w-[80px] flex gap-2 items-center px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-primary-200"
            onClick={toggleSupportLevel}
          >
            <span className="pt-1 whitespace-nowrap">4동기화</span>
            {levelIdxSupport === 1 ? (
              <FaCheckCircle className="text-primary-200" />
            ) : (
              <FaRegCircle className="text-primary-200" />
            )}
          </div>
        </div>
        {renderList(supportLv)}
      </div>
    </div>
  );
}
