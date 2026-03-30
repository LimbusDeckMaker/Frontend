import React, { useEffect, useMemo, useState } from "react";
import KeywordHighlighted from "../KeywordHighlighted";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import { getSkillImagePathCandidates } from "@/utils/getSkillImagePath";

interface SkillCardProps {
  type: string;
  synchronization: number;
  skill: Skill[];
  referenceImageUrl?: string;
  characterNameEn?: string;
  identityNameEn?: string;
  /**
   * 목록에 Skill 3 카드가 2장 이상일 때, 두 번째 카드(skillSeq 3)는 일러스트 파일 번호 `…05.png` 사용.
   * 첫 번째는 `…03.png`. `skill3DuplicateRank`가 1이고 `skill3CardCount`≥2일 때만 치환.
   */
  skill3DuplicateRank?: number;
  skill3CardCount?: number;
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
}

const IdentitySkillCard = ({
  type,
  synchronization,
  skill,
  referenceImageUrl,
  characterNameEn,
  identityNameEn,
  skill3DuplicateRank,
  skill3CardCount,
}: SkillCardProps) => {
  const targetLevel = synchronization + 3;
  const currentSkill =
    skill.find((s) => s.level === targetLevel) ?? skill[synchronization];

  const getEngName = useGetEngName();

  const resourceEngName = getEngName(currentSkill.resource);
  const typeEngName = getEngName(currentSkill.type);

  const resourceGradient =
    resourceGradientMap[currentSkill.resource] ?? amber600Gradient;

  /** Skill 3 카드가 2장 이상이면 두 번째 장만 일러스트 `05`, 나머지는 API skillSeq 그대로 */
  const imageSkillSeq = useMemo(() => {
    const seq = currentSkill.skillSeq;
    if (
      seq === 3 &&
      skill3DuplicateRank === 1 &&
      (skill3CardCount ?? 0) >= 2
    ) {
      return 5;
    }
    return seq;
  }, [currentSkill.skillSeq, skill3DuplicateRank, skill3CardCount]);

  const skillImageCandidates = useMemo(
    () =>
      getSkillImagePathCandidates(
        referenceImageUrl,
        characterNameEn,
        identityNameEn,
        imageSkillSeq,
        synchronization
      ),
    [
      referenceImageUrl,
      characterNameEn,
      identityNameEn,
      imageSkillSeq,
      synchronization,
    ]
  );

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [skillImageVisible, setSkillImageVisible] = useState(true);
  const skillImagePath = skillImageCandidates?.[candidateIdx] ?? null;

  useEffect(() => {
    setCandidateIdx(0);
    setSkillImageVisible(true);
  }, [skillImageCandidates]);

  return (
    <div className="relative overflow-hidden rounded-lg bg-primary-500 px-4 py-4 font-pretendard sm:px-5">
      {/* 자원색 그라데이션 레이어 — 수비 포함 동일, 자원 없으면 amber-600 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: resourceGradient,
        }}
      />
      {skillImagePath && skillImageVisible ? (
        <div
          className="absolute right-0 top-1/2 z-0 h-[208px] w-[208px] -translate-y-1/2 overflow-hidden rounded-lg opacity-50 pointer-events-none"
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
        <div className="xl:flex xl:gap-3 items-center">
          {/* 스킬 이름 */}
          <div className="text-sm sm:text-lg xl:text-xl pr-4 lg:p-0 xl:mb-0">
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
            <span className="pr-2 text-m-title font-normal">{currentSkill.name}</span>
            {/* 공격 타입 이미지 */}
            <span className="pr-2">
              <Image
                src={`/assets/attackType/${typeEngName}.webp`}
                alt="attackTypeImg"
                className="inline-block w-auto h-8 ml-[1px] mb-1"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
            </span>
            <span className="inline-flex items-center translate-y-[3px]">
              {/* 코인 이미지 */}
              {[...Array(currentSkill.coinNum)].map((_, index) => {
                const effectKey = `coin${index + 1}Effect`;
                const effect = (currentSkill[effectKey as keyof Skill] as string) ?? "";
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
                    className="w-auto h-[1em] mr-[2px]"
                    width={16}
                    height={16}
                    loading="lazy"
                  />
                );
              })}
            </span>
          </div>

          {/* 스킬 스펙 - 공격타입 오른쪽에 코인, 가중치 등 */}
          <div className="items-center text-primary-100 text-[12px]">
            {/* 윗단 */}
            <div className="flex items-center pb-2 gap-1 md:gap-3">

              <span className="flex items-center">
                <span className="w-[3em]">가중치 </span>
                {[...Array(currentSkill.atkWeight)].map((_, index) => (
                  <div
                    key={index}
                    className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-600 ml-[3px] mb-0.5"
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
                <span className="text-white pl-1">{currentSkill.power}</span>
              </span>

              <span className="">
                기본 위력 : {" "}
                <span className="">{currentSkill.skillPower}</span>
              </span>
              <span className="">
                코인 위력{" "}
                <span className="">{currentSkill.coinPower}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs sm:text-sm">
          <KeywordHighlighted text={currentSkill.normalEffect} />
          <div className="mt-1 font-normal">
            {[...Array(currentSkill.coinNum)].map((_, index) => {
              const effectKey = `coin${index + 1}Effect`;
              const effect = (currentSkill[effectKey as keyof Skill] as string) ?? "";
              if (effect.trim() !== "") {
                const effectParts = effect.split("\n");

                return (
                  <div className="flex items-start" key={index}>
                    <Image
                      src={`/assets/coin/coin${index + 1}.webp`}
                      alt="coinImg"
                      className="mr-1 mt-0.5 w-auto h-4"
                      width={1024}
                      height={1024}
                      quality={10}
                      loading="lazy"
                    />
                    <div>
                      {effectParts.map((part: string, partIndex: number) => (
                        <React.Fragment key={partIndex}>
                          <KeywordHighlighted text={part} />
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
      </div>
    </div>
  );
};

// 단일 소스: 자원별 border 클래스 + hex (tailwind res-*와 동기화)
const resourceConfig: { [key: string]: { borderClass: string; hex: string } } = {
  분노: { borderClass: "border-b-res-red", hex: "#8A3126" },
  색욕: { borderClass: "border-b-res-orange", hex: "#B3622E" },
  나태: { borderClass: "border-b-res-yellow", hex: "#E48800" },
  탐식: { borderClass: "border-b-res-green", hex: "#618129" },
  우울: { borderClass: "border-b-res-blue", hex: "#316672" },
  오만: { borderClass: "border-b-res-navy", hex: "#175184" },
  질투: { borderClass: "border-b-res-purple", hex: "#653E76" },
};

/** 왼쪽: 자원색 60% 불투명 → 카드 너비 86% 지점에서 0%까지 감소 (이후 투명) */
const hexToGradient = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `linear-gradient(to right, rgb(${r} ${g} ${b} / 0.6) 0%, transparent 86%)`;
};

/** Tailwind `amber-600` — 자원이 없거나 매핑에 없을 때 */
const amber600Gradient = hexToGradient("#d97706");

const resourceGradientMap = Object.fromEntries(
  Object.entries(resourceConfig).map(([k, v]) => [k, hexToGradient(v.hex)])
);

export default IdentitySkillCard;
