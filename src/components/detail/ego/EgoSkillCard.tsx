import React, { useEffect, useMemo, useState } from "react";
import KeywordHighlightedFiltered from "../KeywordHighlightedFiltered";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import {
  amber600Gradient,
  resourceGradientMap,
} from "@/utils/resourceSkillCardGradient";
import { resolveEgoSkillCardProfileBgUrl } from "@/utils/egoCdnImage";

interface SkillCardProps {
  type: string;
  synchronization: number;
  skill: Skill[];
  keywords: string[];
  profileBaseImageUrl: string;
}

interface Skill {
  name: string;
  power: string;
  mentalConsume: number;
  atkType: string;
  resource: string;
  skillPower: number;
  coinPower: number;
  atkWeight: number;
  construeLevel: number;
  coinNum: number;
  normalEffect: string;
  coin1Effect: string;
  coin2Effect: string;
  coin3Effect: string;
  coin4Effect: string;
  coin5Effect: string;
}

const EgoSkillCard = ({
  type,
  synchronization,
  skill, keywords,
  profileBaseImageUrl,
}: SkillCardProps) => {
  const getEngName = useGetEngName();

  if (!skill || skill.length === 0) {
    return null;
  }

  const currentSkill = skill[Math.min(synchronization, skill.length - 1)];

  const profileBgUrl = useMemo(
    () =>
      resolveEgoSkillCardProfileBgUrl(
        profileBaseImageUrl,
        type === "Corrosion" ? "erosion" : "awaken"
      ),
    [profileBaseImageUrl, type]
  );

  const [profileBgVisible, setProfileBgVisible] = useState(true);
  useEffect(() => {
    setProfileBgVisible(true);
  }, [profileBgUrl]);

  const resourceEngName = getEngName(currentSkill.resource);
  const typeEngName = getEngName(currentSkill.atkType);
  const resourceGradient =
    resourceGradientMap[currentSkill.resource] ?? amber600Gradient;

  const skillKindLabel =
    type === "Corrosion" ? "침식 스킬" : "각성 스킬";

  return (
    <div className="relative overflow-hidden rounded-lg bg-primary-500 px-4 py-4 font-pretendard-regular sm:px-5">
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: resourceGradient }}
      />
      {/*
        침식: 루트는 overflow-hidden → inset shadow는 자식 레이어에만 (shadow-inner-red)
      */}
      {type === "Corrosion" ? (
        <div
          className="pointer-events-none absolute inset-0 z-[1] rounded-lg shadow-inner-red"
          aria-hidden
        />
      ) : null}
      {profileBgUrl && profileBgVisible ? (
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
            src={profileBgUrl}
            alt=""
            width={208}
            height={208}
            className="h-full w-full object-cover"
            unoptimized
            onError={() => setProfileBgVisible(false)}
          />
        </div>
      ) : null}
      <div className="relative z-10">
        <div className="flex flex-col">
          <div className="text-sm sm:text-lg xl:text-xl">
            {currentSkill.resource !== "없음" && (
              <Image
                src={`/assets/resource/${resourceEngName}.webp`}
                alt=""
                className="inline-block w-auto h-6 mr-1 mb-1"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
            )}
            <span className="pr-2 font-sansBold text-m-title text-white">
              {skillKindLabel}
            </span>
            <span className="pr-2">
              <Image
                src={`/assets/attackType/${typeEngName}.webp`}
                alt=""
                className="inline-block w-auto h-8 ml-[1px] mb-1"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
            </span>
            <span className="inline-flex items-center translate-y-[3px]">
              {[...Array(currentSkill.coinNum)].map((_, index) => {
                const effectKey = `coin${index + 1}Effect`;
                const effect = currentSkill[effectKey as keyof Skill] as string;
                const effectParts = effect.split("\n");
                let coinString = "normal_coin";
                const isUnbreakableCoin = effectParts[0] === "파게 불가 코인";
                if (isUnbreakableCoin) {
                  coinString = "unbreakable_coin";
                }
                return (
                  <Image
                    key={index}
                    src={`/assets/coin/${coinString}.webp`}
                    alt=""
                    className="w-auto h-[1em] mr-[2px]"
                    width={16}
                    height={16}
                    loading="lazy"
                  />
                );
              })}
            </span>
          </div>

          <div className="items-center text-primary-100 text-[12px]">
            <div className="flex flex-wrap items-center pb-2 gap-x-2 gap-y-1 md:gap-3">
              <span className="flex items-center gap-1">
                <Image
                  src="/assets/Sanity.webp"
                  alt=""
                  className="inline-block w-auto h-5"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                />
                <span>정신력 소모량</span>
                <span className="text-white">{currentSkill.mentalConsume}</span>
              </span>

              <span className="flex items-center">
                <span className="w-[3em]">가중치 </span>
                {[...Array(currentSkill.atkWeight)].map((_, index) => (
                  <div
                    key={index}
                    className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-600 ml-[3px] mb-0.5"
                  />
                ))}
              </span>

              <span className="pr-2">
                공격 레벨{" "}
                <span className="text-white pl-1">{currentSkill.power}</span>
              </span>

              <span>
                기본 위력{" "}
                <span className="text-white">{currentSkill.skillPower}</span>
              </span>
              <span>
                코인 위력{" "}
                <span className="text-white">{currentSkill.coinPower}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs sm:text-sm">
          <KeywordHighlightedFiltered text={currentSkill.normalEffect} keywords={keywords} />
          <div className="mt-1 font-normal">
            {[...Array(currentSkill.coinNum)].map((_, index) => {
              const effectKey = `coin${index + 1}Effect`;
              const effect = currentSkill[effectKey as keyof Skill] as string;
              if (effect.trim() !== "") {
                const effectParts = effect.split("\n");
                return (
                  <div className="flex items-start" key={index}>
                    <Image
                      src={`/assets/coin/coin${index + 1}.webp`}
                      alt=""
                      className="mr-1 mt-0.5 w-auto h-4"
                      width={1024}
                      height={1024}
                      quality={10}
                      loading="lazy"
                    />
                    <div>
                      {effectParts.map((part: string, partIndex: number) => (
                        <React.Fragment key={partIndex}>
                          <KeywordHighlightedFiltered text={part} keywords={keywords} />
                          {partIndex !== effectParts.length - 1}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EgoSkillCard;
