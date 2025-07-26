"use client";
import Image from "next/image";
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
  passives,
  cards,
}: {
  passives: PassiveData[];
  cards: CardData[];
}) {
  const getEngName = useGetEngName();
  const resourcesImg = ["분노", "색욕", "나태", "탐식", "오만", "우울", "질투"];
  const resourceTotals = cards
    .filter((card) => card.useCase === "편성")
    .reduce((acc: number[], card) => {
      card.resources.forEach((num, idx) => {
        acc[idx] = (acc[idx] || 0) + num;
      });
      return acc;
    }, []);

  return (
    <div className="flex flex-col gap-1 sm:gap-2 md:gap-4">
      <div className="text-primary-100 text-lg sm:text-xl md:text-2xl lg:text-3xl">
        패시브
      </div>
      {!passives || passives.length === 0 ? (
        <div className="flex justify-center items-center text-gray-500">
          등록된 패시브가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col gap-1 sm:gap-2 md:gap-3 bg-primary-400 text-white p-1 sm:p-2 md:p-3 rounded-lg">
          {" "}
          {passives.map((p, idx) => {
            const resIdx = resourcesImg.findIndex((r) => r === p.resource);
            const total = resourceTotals[resIdx] ?? 0;
            const colorClass =
              total >= p.resourceNum ? "text-light-blue-200" : "text-red-300";
            const resourceEngName = getEngName(p.resource);

            return (
              <div
                key={idx}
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
      )}
    </div>
  );
}
