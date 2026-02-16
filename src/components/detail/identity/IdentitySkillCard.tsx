"use client";

import React from "react";
import KeywordHighlighted from "../KeywordHighlighted";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import { Skill } from "@/interfaces/identityDetail";

interface SkillCardProps {
  type: string;
  synchronization: number;
  skill: Skill[];
}

/** 죄악 속성 → hex 색상 매핑 (그라데이션용) */
const resourceHexMap: Record<string, string> = {
  분노: "#8A3126",
  색욕: "#B3622E",
  나태: "#E48800",
  탐식: "#618129",
  우울: "#316672",
  오만: "#175184",
  질투: "#653E76",
};

/** 죄악 속성 → border 색상 */
const resourceBorderMap: Record<string, string> = {
  분노: "border-l-res-red",
  색욕: "border-l-res-orange",
  나태: "border-l-res-yellow",
  탐식: "border-l-res-green",
  우울: "border-l-res-blue",
  오만: "border-l-res-navy",
  질투: "border-l-res-purple",
};

const IdentitySkillCard = ({ type, synchronization, skill }: SkillCardProps) => {
  const currentSkill = skill[synchronization];
  const getEngName = useGetEngName();
  const resourceEngName = getEngName(currentSkill.resource);
  const typeEngName = getEngName(currentSkill.type);
  const hexColor = resourceHexMap[currentSkill.resource] || "#3A2716";
  const borderClass = resourceBorderMap[currentSkill.resource] || "border-l-primary-400";

  return (
    <div
      className={`relative overflow-hidden rounded-[5px] bg-[#170C0A] mb-3 border-l-4 ${borderClass}`}
    >
      {/* Sin Color Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(180deg, ${hexColor}99 0%, ${hexColor}00 86%)`,
        }}
      />

      <div className="relative z-10 flex">
        {/* Left: Content */}
        <div className="flex-1 min-w-0 p-4">
          {/* Skill Header */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {/* 자원 아이콘 */}
            {currentSkill.resource !== "없음" && (
              <Image
                src={`/assets/resource/${resourceEngName}.webp`}
                alt={currentSkill.resource}
                className="w-5 h-5 shrink-0"
                width={20}
                height={20}
                loading="lazy"
              />
            )}
            <span className="text-primary-200 text-pc-caption font-sans shrink-0">
              {type}
            </span>
            <span className="text-primary-100 text-pc-body font-sansBold truncate">
              {currentSkill.name}
            </span>
            {/* 공격 타입 아이콘 */}
            <Image
              src={`/assets/attackType/${typeEngName}.webp`}
              alt={currentSkill.type}
              className="w-6 h-6 shrink-0"
              width={24}
              height={24}
              loading="lazy"
            />
          </div>

          {/* Spec Row */}
          <div className="flex items-center gap-3 text-primary-100 text-pc-caption font-sans mb-3 flex-wrap">
            {/* 코인 */}
            <span className="flex items-center">
              {[...Array(currentSkill.coinNum)].map((_, index) => {
                const effectKey = `coin${index + 1}Effect`;
                const effect = currentSkill[effectKey as keyof Skill] as string;
                const isUnbreakable = effect?.split("\n")[0] === "파괴 불가 코인";
                return (
                  <Image
                    key={index}
                    src={`/assets/coin/${isUnbreakable ? "unbreakable_coin" : "normal_coin"}.webp`}
                    alt="coin"
                    className="w-4 h-4 mr-0.5"
                    width={16}
                    height={16}
                    loading="lazy"
                  />
                );
              })}
            </span>

            {/* 가중치 */}
            <span className="flex items-center gap-0.5">
              <span className="text-primary-200 mr-1">가중치</span>
              {[...Array(currentSkill.atkWeight)].map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 bg-yellow-600" />
              ))}
            </span>

            {/* 공격/방어 레벨 */}
            <span className="flex items-center gap-1">
              <Image
                src={type === "DEFENSE" ? "/assets/defense_coin.webp" : "/assets/attack_level.webp"}
                alt="level"
                className="w-4 h-4"
                width={16}
                height={16}
                loading="lazy"
              />
              <span className="text-primary-200">
                {type === "DEFENSE" ? "방어" : "공격"} Lv.
              </span>
              <span className="text-primary-100 font-number">{currentSkill.power}</span>
            </span>

            {/* 위력 */}
            <span>
              <span className="text-primary-200">위력 </span>
              <span className="text-primary-100 font-number">{currentSkill.skillPower}</span>
            </span>
            <span>
              <span className="text-primary-200">코인 </span>
              <span className="text-primary-100 font-number">+{currentSkill.coinPower}</span>
            </span>
          </div>

          {/* Effects */}
          <div className="text-pc-caption sm:text-pc-body text-primary-100 font-sans space-y-1">
            <KeywordHighlighted text={currentSkill.normalEffect} />
            {[...Array(currentSkill.coinNum)].map((_, index) => {
              const effectKey = `coin${index + 1}Effect`;
              const effect = currentSkill[effectKey as keyof Skill] as string;
              if (!effect?.trim()) return null;

              const effectParts = effect.split("\n");
              return (
                <div className="flex items-start gap-1" key={index}>
                  <Image
                    src={`/assets/coin/coin${index + 1}.webp`}
                    alt={`coin${index + 1}`}
                    className="w-4 h-4 mt-0.5 shrink-0"
                    width={16}
                    height={16}
                    loading="lazy"
                  />
                  <div>
                    {effectParts.map((part: string, partIndex: number) => (
                      <React.Fragment key={partIndex}>
                        <KeywordHighlighted text={part} />
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Skill Image (208×208, radial mask) */}
        <div className="hidden md:flex items-start justify-center w-[208px] shrink-0 pt-2 pr-2">
          <div
            className="w-[208px] h-[208px] relative"
            style={{
              WebkitMaskImage:
                "radial-gradient(circle, rgba(0,0,0,0.4) 0%, transparent 70%)",
              maskImage:
                "radial-gradient(circle, rgba(0,0,0,0.4) 0%, transparent 70%)",
            }}
          >
            {/* 스킬 이미지가 있으면 표시 (현재 API에 별도 스킬이미지 없으므로 공격타입으로 대체) */}
            <Image
              src={`/assets/attackType/${typeEngName}.webp`}
              alt={currentSkill.name}
              fill
              className="object-contain opacity-60"
              sizes="208px"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdentitySkillCard;
