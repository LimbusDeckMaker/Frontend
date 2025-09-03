"use client";
import Image from "next/image";
import { useState } from "react";
import useGetEngName from "@/hooks/useGetEngName";
import { CardData } from "./DeckBuildingWrap";
import { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import ModalLayout from "@/ui/ModalLayout";

export default function DeckBuildingResource({
  cards,
  selectedIdentity,
  selectedEgos,
}: {
  cards: CardData[];
  selectedIdentity: IdentityListInfoDto[][];
  selectedEgos: EgoInfoDto[][];
}) {
  console.log(selectedIdentity);
  console.log(selectedEgos);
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

  // 'types' = 공격 유형 모달, 'resources' = 죄악 자원 모달
  const [openModal, setOpenModal] = useState<null | "types" | "resources">(
    null
  );

  return (
    <>
      <div className="flex flex-col md:flex-row gap-4">
        {/* 공격 유형 */}
        <div className="order-1 md:order-2 flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="text-primary-100 text-lg md:text-xl">공격 유형</div>
            <button
              type="button"
              className="text-primary-200 underline underline-offset-4 hover:opacity-80 focus:outline-none"
              onClick={() => setOpenModal("types")}
            >
              상세보기
            </button>
          </div>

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
                <div key={src} className="flex items-center gap-1">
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

        {/* 죄악 자원 */}
        <div className="order-2 md:order-1 flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="text-primary-100 text-lg md:text-xl">죄악 자원</div>
            <button
              type="button"
              className="text-primary-200 underline underline-offset-4 hover:opacity-80 focus:outline-none"
              onClick={() => setOpenModal("resources")}
            >
              상세보기
            </button>
          </div>

          <div className="flex flex-row gap-2 sm:gap-4 flex-wrap">
            {resourcesImg.map((resource, idx) => {
              const resourceEngName = getEngName(resource);
              const total = resourcesTotals[idx];
              const stateClass =
                total === 0
                  ? "opacity-50"
                  : total >= 10
                  ? "[text-shadow:0_0_8px_currentColor]"
                  : "";

              return (
                <div key={resourceEngName} className="flex items-center gap-1">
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

      {/* 공격 유형 모달 */}
      {/* 공격 유형 모달 */}
      <ModalLayout
        isOpen={openModal === "types"}
        onClose={() => setOpenModal(null)}
        className="max-w-2xl"
      >
        <div className="text-primary-100">
          <div className="gap-3 bg-primary-450 py-2 px-4 rounded-xl inline-flex items-center">
            <div className="text-lg font-sansBold">공격 유형</div>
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
                  <div key={src} className="flex items-center gap-1">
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
        </div>
      </ModalLayout>

      {/* 죄악 자원 모달 */}
      <ModalLayout
        isOpen={openModal === "resources"}
        onClose={() => setOpenModal(null)}
        className="max-w-2xl"
      >
        <div className="text-primary-100">
          <div className="gap-3 bg-primary-450 py-2 px-4 rounded-xl inline-flex justify-center">
            <div className="text-lg font-sansBold">죄악 자원</div>
            <div className="flex flex-row gap-2 sm:gap-4 flex-wrap">
              {resourcesImg.map((resource, idx) => {
                const resourceEngName = getEngName(resource);
                const total = resourcesTotals[idx];
                const stateClass =
                  total === 0
                    ? "opacity-50"
                    : total >= 10
                    ? "[text-shadow:0_0_8px_currentColor]"
                    : "";

                return (
                  <div
                    key={resourceEngName}
                    className="flex items-center gap-1"
                  >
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
      </ModalLayout>
    </>
  );
}
