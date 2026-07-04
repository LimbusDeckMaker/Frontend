"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SIN_HEX_MAP, type SinType } from "@/constants/sinColor";

/**
 * SkillCard Design System
 *
 * color: 죄악 속성별 (분노~질투) 또는 passive (primary-400)
 * colorOpacity: Linear gradient 0%/60%~86%/0%
 * skillImageSize: 208×208
 * skillImageOpacity: Radial gradient 0%/40%~100%/0%
 * option: attackTypeImage, coinImage, attackLevel, basePower, coinPower, EGO resource (RES/OWN)
 */

export interface SkillCardOption {
  /** 공격 타입 이미지 URL */
  attackTypeImage?: string;
  /** 코인 이미지 URL */
  coinImage?: string;
  /** 공격 레벨 */
  attackLevel?: number;
  /** 기본 위력 */
  basePower?: number;
  /** 코인 위력 */
  coinPower?: number;
  /** EGO 자원 타입 */
  egoResource?: "RES" | "OWN";
}

export interface SkillCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 죄악 속성 컬러 */
  color: SinType;
  /** 스킬 이미지 URL */
  skillImage?: string;
  /** 스킬 이름 */
  skillName?: string;
  /** 옵션 데이터 */
  option?: SkillCardOption;
}

const SkillCard = React.forwardRef<HTMLDivElement, SkillCardProps>(
  ({ className, color, skillImage, skillName, option, children, ...props }, ref) => {
    const hexColor = SIN_HEX_MAP[color];

    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden rounded-[10px] border border-primary-300",
          "bg-primary-500 p-4",
          className
        )}
        {...props}
      >
        {/* Color Gradient Overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${hexColor}99 60%, ${hexColor}DB 86%, transparent 100%)`,
          }}
        />

        {/* Skill Image with Radial Opacity */}
        {skillImage && (
          <div className="relative flex justify-center mb-3">
            <div
              className="w-[208px] h-[208px] relative"
              style={{
                WebkitMaskImage:
                  "radial-gradient(circle, rgba(0,0,0,0.4) 0%, transparent 100%)",
                maskImage:
                  "radial-gradient(circle, rgba(0,0,0,0.4) 0%, transparent 100%)",
              }}
            >
              <img
                src={skillImage}
                alt={skillName || "skill"}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="relative z-10">
          {skillName && (
            <h3 className="text-primary-100 font-sansBold text-pc-body mb-2">
              {skillName}
            </h3>
          )}

          {/* Option Grid */}
          {option && (
            <div className="flex flex-wrap gap-2 items-center">
              {option.attackTypeImage && (
                <img
                  src={option.attackTypeImage}
                  alt="attack type"
                  className="w-6 h-6"
                />
              )}
              {option.coinImage && (
                <img
                  src={option.coinImage}
                  alt="coin"
                  className="w-5 h-5"
                />
              )}
              {option.attackLevel !== undefined && (
                <span className="text-primary-100 text-pc-caption font-sans">
                  Lv.{option.attackLevel}
                </span>
              )}
              {option.basePower !== undefined && (
                <span className="text-primary-100 text-pc-caption font-number">
                  {option.basePower}
                </span>
              )}
              {option.coinPower !== undefined && (
                <span className="text-primary-100 text-pc-caption font-number">
                  +{option.coinPower}
                </span>
              )}
              {option.egoResource && (
                <span
                  className={cn(
                    "text-pc-caption font-sans px-1 rounded",
                    option.egoResource === "OWN"
                      ? "bg-primary-300 text-primary-100"
                      : "bg-primary-200 text-primary-500"
                  )}
                >
                  {option.egoResource}
                </span>
              )}
            </div>
          )}

          {children}
        </div>
      </div>
    );
  }
);

SkillCard.displayName = "SkillCard";

export { SkillCard };
export type { SinType };
