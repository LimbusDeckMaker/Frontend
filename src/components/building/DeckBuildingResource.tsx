"use client";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import { CardData } from "./DeckBuildingWrap";

export default function DeckBuildingResource({ cards }: { cards: CardData[] }) {
  const getEngName = useGetEngName();

  const resourcesImg = ["분노", "색욕", "나태", "탐식", "오만", "우울", "질투"];
  const resistanceImg = [
    "/assets/attackType/infoAttackType/slash_small.webp",
    "/assets/attackType/infoAttackType/pierce_small.webp",
    "/assets/attackType/infoAttackType/blunt_small.webp",
  ];

  const arrangedCards = cards.filter((card) => card.useCase === "편성");
  const resourcesTotals = resourcesImg.map((_, idx) =>
    arrangedCards.reduce((sum, card) => sum + (card.resources?.[idx] ?? 0), 0)
  );

  const typesTotals = resistanceImg.map((_, idx) =>
    arrangedCards.reduce((sum, card) => sum + (card.types?.[idx] ?? 0), 0)
  );

  return (
    <div className="flex flex-col md:flex-row-reverse gap-4">
      <div className="order-1 md:order-2 flex-1">
        <div className="text-primary-100 text-xl md:text-2xl">공격 유형</div>
        <div className="flex flex-row gap-2 sm:gap-4 flex-wrap">
          {resistanceImg.map((src, idx) => {
            const total = typesTotals[idx];
            const stateClass =
              total === 0
                ? "opacity-50"
                : total >= 10
                ? "[text-shadow:0_0_8px_currentColor]"
                : "";

            return (
              <div key={src} className={`flex items-center gap-1`}>
                <Image
                  src={src}
                  alt={`resistance-${idx}`}
                  className="inline-block w-auto h-6"
                  width={24}
                  height={24}
                  quality={80}
                  loading="lazy"
                  draggable={false}
                />
                <span className={stateClass}>{total}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="order-2 md:order-1 flex-1">
        <div className="text-primary-100 text-xl md:text-2xl">죄악 자원</div>
        <div className="flex flex-row gap-2 sm:gap-4 flex-wrap">
          {resourcesImg.map((resource, idx) => {
            const resourceEngName = getEngName(resource);
            const total = resourcesTotals[idx];
            // total이 0이면 반투명, 10 초과면 테두리 번짐(글로우) 효과
            const stateClass =
              total === 0
                ? "opacity-50"
                : total >= 10
                ? "[text-shadow:0_0_8px_currentColor]"
                : "";

            return (
              <div key={resourceEngName} className={`flex items-center gap-1 `}>
                <Image
                  src={`/assets/resource/${resourceEngName}.webp`}
                  alt={resourceEngName}
                  className="inline-block w-auto h-6"
                  width={24}
                  height={24}
                  quality={80}
                  loading="lazy"
                  draggable={false}
                />
                <span className={stateClass}>{total}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
