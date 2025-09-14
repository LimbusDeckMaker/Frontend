"use client";
import Image from "next/image";
import { useState } from "react";
import useGetEngName from "@/hooks/useGetEngName";
import { CardData, EgoCardData } from "./DeckBuildingWrap";
import { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import ModalLayout from "@/ui/ModalLayout";
import sinnersData from "@/constants/sinners.json";

export default function DeckBuildingResource({
  cards,
  egoCards,
}: {
  cards: CardData[];
  egoCards: EgoCardData[][];
}) {
  const getEngName = useGetEngName();

  const resourcesImg = ["분노", "색욕", "나태", "탐식", "오만", "우울", "질투"];
  const resistanceImg = [
    "/assets/attackType/infoAttackType/slash_small.webp",
    "/assets/attackType/infoAttackType/pierce_small.webp",
    "/assets/attackType/infoAttackType/blunt_small.webp",
  ];

  const arrangedPairs = cards
    .map((card, idx) => ({ card, idx }))
    .filter(({ card }) => card.useCase === "편성");

  const arrangedCards: CardData[] = arrangedPairs.map(({ card }) => card);

  const arrangedEgoCards: EgoCardData[][] = arrangedPairs.map(
    ({ idx }) => egoCards[idx] ?? []
  );

  const resourcesTotals = resourcesImg.map((_, idx) =>
    arrangedCards.reduce((sum, card) => sum + (card.resources?.[idx] ?? 0), 0)
  );
  const typesTotals = resistanceImg.map((_, idx) =>
    arrangedCards.reduce((sum, card) => sum + (card.types?.[idx] ?? 0), 0)
  );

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
      <ModalLayout
        isOpen={openModal === "types"}
        onClose={() => setOpenModal(null)}
        className="!max-w-[400px] md:!max-w-[400px]"
      >
        <div className="text-primary-100 space-y-4">
          {/* 합계(기존 표시 유지) */}
          <div className="gap-3 bg-primary-450 py-2 px-2 w-full rounded-xl inline-flex content-between items-center">
            <div className="text-base md:text-lg font-sansBold">공격 유형</div>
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
                  <div key={`sum-${src}`} className="flex items-center gap-1">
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

          {/* 카드별 상세 */}
          <div className=" rounded-xl">
            <div className="flex flex-col space-y-3 gap-2">
              {arrangedCards.map((card) => {
                const typeCounts = card.types ?? [0, 0, 0]; // [slash, pierce, blunt]
                const sinnerIdx =
                  sinnersData.findIndex((s) => s.name === card.sinnerName) + 1;
                return (
                  <div
                    key={`types-row-${card.id}-${card.identityName}`}
                    className="flex flex-col rounded-xl overflow-hidden"
                  >
                    {/* identity 이름 */}
                    <div className="min-w-0 mr-3 flex items-center gap-1 sm:gap-3  bg-primary-300 px-2 py-1 w-full">
                      <div className="bg-primary-450 rounded-lg p-1 flex items-center justify-center ">
                        <Image
                          src={`/assets/profile/logo/${sinnerIdx}.webp`}
                          alt={card.sinnerName}
                          className="block w-6 h-6 rounded-full"
                          width={64}
                          height={64}
                          quality={10}
                          loading="lazy"
                        />
                      </div>
                      <div className="truncate ">{card.identityName}</div>
                    </div>

                    <div className="flex flex-row gap-3 sm:gap-4 bg-primary-450 py-3 w-full px-2 items-center">
                      <Image
                        src={card.afterProfileImage}
                        alt={card.sinnerName}
                        className="block w-10 h-10 rounded-full"
                        width={64}
                        height={64}
                        quality={10}
                        loading="lazy"
                      />
                      <div className="flex-1 flex justify-center gap-5">
                        {resistanceImg.map((src, idx) => {
                          const n = typeCounts[idx] ?? 0;
                          const stateClass =
                            n === 0
                              ? "opacity-50"
                              : n >= 10
                              ? "[text-shadow:0_0_8px_currentColor]"
                              : "";

                          const label = `${idx + 1}skill`;

                          return (
                            <div
                              key={`types-cell-${card.id}-${idx}`}
                              className="flex flex-col items-center gap-1"
                            >
                              {/* 상단 라벨 */}
                              <span className=" leading-none opacity-80">
                                {label}
                              </span>

                              {/* 아이콘 + 수치 */}
                              <div className="flex items-center gap-1">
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
                                <span className={stateClass}>{n}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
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
        // className="max-w-2xl"
        className="!max-w-[600px] md:!max-w-[600px]"
      >
        <div className="text-primary-100 space-y-4">
          <div className="w-full gap-1 sm:gap-3 bg-primary-450 py-1 sm:py-2 px-2 sm:px-4 rounded-xl flex-col sm:flex-row inline-flex justify-center">
            <div className="text-lg font-sansBold">죄악 자원</div>
            <div className="flex flex-row gap-1 sm:gap-4 flex-wrap">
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
                      className="inline-block w-auto h-5 sm:h-7"
                      width={24}
                      height={24}
                      quality={80}
                      loading="lazy"
                      draggable={false}
                    />
                    <span className={`${stateClass} text-xs sm:text-sm`}>
                      {total}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 카드별 상세 (죄악 자원) */}
          <div className=" rounded-xl">
            <div className="flex flex-col space-y-3 gap-2">
              {arrangedCards.map((card, idx) => {
                const sinnerIdx =
                  sinnersData.findIndex((s) => s.name === card.sinnerName) + 1;

                return (
                  <div
                    key={`resources-row-${card.id}-${card.identityName}`}
                    className="flex flex-col rounded-xl overflow-hidden"
                  >
                    {/* identity 이름 */}
                    <div className="min-w-0 mr-3 flex items-center gap-3 bg-primary-300 px-2 py-1 w-full">
                      <div className="bg-primary-450 rounded-lg p-1 flex items-center justify-center ">
                        <Image
                          src={`/assets/profile/logo/${sinnerIdx}.webp`}
                          alt={card.sinnerName}
                          className="block w-6 h-6 rounded-full"
                          width={64}
                          height={64}
                          quality={10}
                          loading="lazy"
                        />
                      </div>
                      <div className="truncate ">{card.identityName}</div>

                      {/* 오른쪽 끝: 해당 카드의 자원 표시 (cnt >= 1만), 개수 내림차순 정렬 */}
                      <div className="ml-auto flex justify-end sm:gap-2 gap-1 flex-wrap">
                        {(() => {
                          const sorted = (card.resources ?? [])
                            .map((cnt, idx) => ({ cnt, idx }))
                            .filter(({ cnt }) => cnt && cnt > 0)
                            .sort((a, b) => b.cnt - a.cnt || a.idx - b.idx);

                          return sorted.map(({ cnt, idx }) => {
                            const resourceKorean = resourcesImg[idx];
                            const resourceEng = getEngName(resourceKorean);
                            const stateClass =
                              cnt >= 10
                                ? "[text-shadow:0_0_8px_currentColor]"
                                : "";

                            return (
                              <div
                                key={`res-cell-${card.id}-${idx}`}
                                className="flex items-center gap-0.5 sm:gap-1"
                              >
                                <Image
                                  src={`/assets/resource/${resourceEng}.webp`}
                                  alt={resourceEng}
                                  className="inline-block w-auto h-5 sm:h-7"
                                  width={24}
                                  height={24}
                                  quality={80}
                                  loading="lazy"
                                  draggable={false}
                                />
                                <span
                                  className={`${stateClass} text-xs sm:text-sm`}
                                >
                                  {cnt}
                                </span>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                    {/* 프로필(왼쪽 고정) + 자원(가운데) */}
                    <div className="flex flex-row gap-3 sm:gap-4 bg-primary-450 py-3 w-full px-2 items-center">
                      <div className="flex flex-col gap-2 w-full">
                        {arrangedEgoCards[idx].map((ego, egoIdx) => (
                          <div
                            key={`ego-row-${card.id}-${ego.id}`}
                            className={`flex flex-col sm:flex-row gap-2 sm:gap-3 items-start sm:items-center ${
                              egoIdx !== arrangedEgoCards[idx].length - 1
                                ? "border-b border-primary-300 pb-2 mb-2"
                                : ""
                            }`}
                          >
                            {/* 모바일: zoomImage + 등급/이름 한 줄 */}
                            <div className="flex items-center gap-2 sm:hidden">
                              <Image
                                src={ego.zoomImage}
                                alt={ego.name ?? "EGO"}
                                className="block w-8 h-8 sm:w-10 sm:h-10 rounded-full"
                                width={64}
                                height={64}
                                quality={10}
                                loading="lazy"
                                draggable={false}
                              />
                              <div className="flex gap-2 items-center">
                                <Image
                                  src={`/assets/common/${ego.grade}.webp`}
                                  className="h-6 w-auto"
                                  width={40}
                                  height={40}
                                  alt="ego grade"
                                  loading="lazy"
                                />
                                <div>{ego.name}</div>
                              </div>
                            </div>

                            {/* 데스크탑: 왼쪽 고정 프로필 */}
                            <Image
                              src={ego.zoomImage}
                              alt={ego.name ?? "EGO"}
                              className="hidden sm:block w-10 h-10 rounded-full"
                              width={64}
                              height={64}
                              quality={10}
                              loading="lazy"
                              draggable={false}
                            />

                            {/* 우측 정보 */}
                            <div className="flex-1">
                              {/* 등급 + 이름 (데스크탑 전용) */}
                              <div className="hidden sm:flex gap-2 items-center">
                                <Image
                                  src={`/assets/common/${ego.grade}.webp`}
                                  className="h-6 w-auto"
                                  width={40}
                                  height={40}
                                  alt="ego grade"
                                  loading="lazy"
                                />
                                <div>{ego.name}</div>
                              </div>

                              {/* 자원 여부 */}
                              <div className="mt-2 sm:mt-1 flex flex-row gap-1 sm:gap-4 flex-wrap">
                                {resourcesImg.map((resource, rIdx) => {
                                  const resourceEngName = getEngName(resource);
                                  const cnt = ego.cost?.[rIdx] ?? 0;
                                  const total = resourcesTotals[rIdx]; // 덱 전체 자원 합계
                                  let stateClass = "";
                                  if (cnt === 0) {
                                    stateClass = "opacity-50";
                                  } else if (total < cnt) {
                                    stateClass = "text-red-500 font-bold";
                                  }

                                  return (
                                    <div
                                      key={`${ego.id}-${resourceEngName}-${rIdx}`}
                                      className="flex items-center gap-1"
                                    >
                                      <Image
                                        src={`/assets/resource/${resourceEngName}.webp`}
                                        alt={resourceEngName}
                                        className="inline-block w-auto h-5 sm:h-7"
                                        width={24}
                                        height={24}
                                        quality={80}
                                        loading="lazy"
                                        draggable={false}
                                      />
                                      <span
                                        className={`inline-block w-2 text-center text-xs sm:text-sm ${stateClass}`}
                                      >
                                        {cnt}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 가운데 영역 (자원 아이콘 등을 배치할 수 있는 영역) */}
                      <div className="flex-1 flex justify-center gap-5"></div>
                    </div>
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
