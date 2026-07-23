import React, { useMemo, useState } from "react";
import KeywordHighlightedFiltered from "../KeywordHighlightedFiltered";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import { getSkillImagePathCandidates } from "@/utils/getSkillImagePath";
import {
  hexToGradient,
  resourceGradientMap,
} from "@/utils/resourceSkillCardGradient";

const gray700Gradient = hexToGradient("#374151");

interface SkillCardProps {
  type: string;
  synchronization: number;
  skill: Skill[];
  referenceImageUrl?: string | null;
  characterNameEn?: string;
  identityNameEn?: string;
  keywords: string[];
  /**
   * 같은 skillSeq 카드가 2장 이상일 때 행 순번·총개수.
   * 첫 장은 `…NN.png`, 둘째 장부터는 `…NN_N.png` 우선 (스킬 1~4·수비 공통).
   */
  skillDuplicateRank?: number;
  skillDuplicateCount?: number;
}

interface Skill {
  name: string;
  power: string;
  type: string;
  resource: string;
  skillSeq: number;
  skillPower: number;
  coinPower: number;
  coinNum: number;
  atkWeight: number;
  level: number;
  normalEffect: string;
  coin1Effect: string;
  coin2Effect: string;
  coin3Effect: string;
  coin4Effect: string;
  coin5Effect: string;
  coin6Effect?: string | null;
  coin7Effect?: string | null;
  coin8Effect?: string | null;
  coin9Effect?: string | null;
  playableDescription?: string;
}

const IdentitySkillCard = ({
  type,
  synchronization,
  skill,
  referenceImageUrl,
  characterNameEn,
  identityNameEn,
  keywords,
  skillDuplicateRank,
  skillDuplicateCount,
}: SkillCardProps) => {
  const targetLevel = synchronization + 3;
  const currentSkill =
    skill.find((s) => s.level === targetLevel) ??
    skill[synchronization] ??
    skill[0];

  const getEngName = useGetEngName();

  const imageSkillSeq = currentSkill?.skillSeq;

  const skillImageCandidates = useMemo(
    () =>
      imageSkillSeq === undefined
        ? null
        : getSkillImagePathCandidates(
            referenceImageUrl,
            characterNameEn,
            identityNameEn,
            imageSkillSeq,
            synchronization,
            skillDuplicateRank,
            skillDuplicateCount
          ),
    [
      referenceImageUrl,
      characterNameEn,
      identityNameEn,
      imageSkillSeq,
      synchronization,
      skillDuplicateRank,
      skillDuplicateCount,
    ]
  );

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [skillImageVisible, setSkillImageVisible] = useState(true);
  /** 후보 목록이 바뀌면 렌더 중 상태 재조정 — effect 없이 첫 후보부터 다시 시도 */
  const [prevCandidates, setPrevCandidates] = useState(skillImageCandidates);
  if (prevCandidates !== skillImageCandidates) {
    setPrevCandidates(skillImageCandidates);
    setCandidateIdx(0);
    setSkillImageVisible(true);
  }
  const skillImagePath = skillImageCandidates?.[candidateIdx] ?? null;

  if (!currentSkill) return null;

  const typeEngName = getEngName(currentSkill.type);

  const mappedGradient = resourceGradientMap[currentSkill.resource];
  const resourceGradient = mappedGradient ?? gray700Gradient;
  const cardBgClass = mappedGradient ? "" : "bg-gray-700";

  return (
    <div
      className={`relative overflow-hidden rounded-lg ${cardBgClass} px-4 py-4 font-pretendard-regular sm:px-5`}
    >
      {/* 자원색 그라데이션 레이어 — resource 있을 때만 오버레이 */}
      {resourceGradient && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: resourceGradient,
          }}
        />
      )}
      {skillImagePath && skillImageVisible ? (
        <div
          className="pointer-events-none absolute right-0 top-1/2 z-0 h-[208px] w-[208px] -translate-y-1/2 overflow-hidden rounded-lg opacity-50"
          style={{
            maskImage:
              "radial-gradient(circle, black 0%, rgba(0,0,0,0.5) 40%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(circle, black 0%, rgba(0,0,0,0.5) 40%, transparent 70%)",
          }}
        >
          <Image
            src={skillImagePath}
            alt=""
            width={208}
            height={208}
            className="h-full w-full object-cover"
            unoptimized
            onError={() => {
              if (
                skillImageCandidates &&
                candidateIdx < skillImageCandidates.length - 1
              ) {
                setCandidateIdx((i) => i + 1);
              } else {
                setSkillImageVisible(false);
              }
            }}
          />
        </div>
      ) : null}
      <div className="relative z-10">
        <div className="flex flex-col">
          {/* 스킬 이름 */}
          <div className="text-sm sm:text-lg xl:text-xl">
            {/* {currentSkill.resource !== "없음" && (
              //  자원 이미지
              <Image
                src={`/assets/resource/${resourceEngName}.webp`}
                alt="resourceImg"
                className="inline-block w-auto h-6 mr-1 mb-1"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
            )} */}
            <span className="pr-2 font-sansBold text-m-title">{type}</span>{" "}
            {/* 1 Skill, 2 Skill, 3 Skill, DEFENSE */}
            <span className="pr-2 font-sans text-m-title">
              {currentSkill.name}
            </span>
            {/* 공격 타입 이미지 */}
            <span className="pr-2">
              <Image
                src={`/assets/attackType/${typeEngName}.webp`}
                alt="attackTypeImg"
                className="mb-1 ml-[1px] inline-block h-8 w-auto"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
            </span>
            <span className="inline-flex translate-y-[3px] items-center">
              {/* 코인 이미지 */}
              {[...Array(currentSkill.coinNum)].map((_, index) => {
                const effectKey = `coin${index + 1}Effect`;
                const effect =
                  (currentSkill[effectKey as keyof Skill] as string) ?? "";
                const effectParts = effect.split("\n");
                let coinString = "normal_coin";
                // 첫 문장이 '파괴 불가 코인'인 경우
                const isUnbreakableCoin = effectParts[0] === "파괴 불가 코인";
                if (isUnbreakableCoin) {
                  coinString = "unbreakable_coin";
                }

                return (
                  <Image
                    key={index}
                    src={`/assets/coin/${coinString}.webp`}
                    alt="coinImg"
                    className="mr-[2px] h-[1em] w-auto"
                    width={16}
                    height={16}
                    loading="lazy"
                  />
                );
              })}
            </span>
          </div>

          {/* 스킬 스펙 - 공격타입 오른쪽에 코인, 가중치 등 */}
          <div className="items-center text-[12px] text-primary-100">
            {/* 윗단 */}
            <div className="flex items-center gap-1 pb-2 md:gap-3">
              <span className="flex items-center">
                <span className="w-[3em]">가중치 </span>
                {[...Array(currentSkill.atkWeight)].map((_, index) => (
                  <div
                    key={index}
                    className="mb-0.5 ml-[3px] h-2 w-2 bg-yellow-600 sm:h-3 sm:w-3"
                  ></div>
                ))}
              </span>
              {/* 만약 type 이 DEFENSE면 /assets/방어코인.webp 사용 */}

              <span className="pr-2">
                {type === "DEFENSE" ? "방어 레벨" : "공격 레벨"}{" "}
                {/* <Image
                  src={
                    type === "DEFENSE"
                      ? "/assets/defense_coin.webp"
                      : "/assets/attack_level.webp"
                  }
                  alt={type === "DEFENSE" ? "defenseTypeImg" : "attackTypeImg"}
                  className="inline-block w-auto h-5 pr-1 mb-1"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                /> */}
                <span className="pl-1 text-white">{currentSkill.power}</span>
              </span>

              <span className="">
                기본 위력 : <span className="">{currentSkill.skillPower}</span>
              </span>
              <span className="">
                코인 위력 <span className="">{currentSkill.coinPower}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs sm:text-sm">
          <KeywordHighlightedFiltered
            text={currentSkill.normalEffect}
            keywords={keywords}
          />
          <div className="mt-1 font-normal">
            {[...Array(currentSkill.coinNum)].map((_, index) => {
              const effectKey = `coin${index + 1}Effect`;
              const effect =
                (currentSkill[effectKey as keyof Skill] as string) ?? "";
              if (effect.trim() !== "") {
                const effectParts = effect.split("\n");

                return (
                  <div className="flex items-start" key={index}>
                    <Image
                      src={`/assets/coin/coin${index + 1}.webp`}
                      alt="coinImg"
                      className="mr-1 mt-0.5 h-4 w-auto"
                      width={1024}
                      height={1024}
                      quality={10}
                      loading="lazy"
                    />
                    <div>
                      {effectParts.map((part: string, partIndex: number) => (
                        <React.Fragment key={partIndex}>
                          <KeywordHighlightedFiltered
                            text={part}
                            keywords={keywords}
                          />
                          {partIndex !== effectParts.length - 1}
                        </React.Fragment>
                      ))}
                    </div>
                    {/* <Typography placeholder={"power"}>{effect}</Typography> */}
                  </div>
                );
              } else {
                return null;
              }
            })}
          </div>
        </div>

        {currentSkill.playableDescription && (
          <div className="mt-2 font-pretendard-regular text-xs text-primary-200 sm:text-sm">

            {currentSkill.playableDescription}
          </div>
        )}
      </div>
    </div>
  );
};

export default IdentitySkillCard;
