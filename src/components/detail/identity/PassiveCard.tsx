"use client";

import React from "react";
import KeywordHighlighted from "../KeywordHighlighted";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";
import { Passives } from "@/interfaces/identityDetail";

interface PassiveCardProps {
  type: string;
  passive: Passives;
}

const resourceHexMap: Record<string, string> = {
  분노: "#8A3126",
  색욕: "#B3622E",
  나태: "#E48800",
  탐식: "#618129",
  우울: "#316672",
  오만: "#175184",
  질투: "#653E76",
};

const resourceBorderMap: Record<string, string> = {
  분노: "border-l-res-red",
  색욕: "border-l-res-orange",
  나태: "border-l-res-yellow",
  탐식: "border-l-res-green",
  우울: "border-l-res-blue",
  오만: "border-l-res-navy",
  질투: "border-l-res-purple",
};

const PassiveCard = ({ type, passive }: PassiveCardProps) => {
  const getEngName = useGetEngName();

  const resources = (passive.resource ?? "")
    .split(",")
    .map((res) => res.trim())
    .filter((res) => res.length > 0);

  const quantities =
    passive.resQuantity >= 30
      ? [Math.floor(passive.resQuantity / 10), passive.resQuantity % 10]
      : [passive.resQuantity];

  const primaryResource = resources[0] || "";
  const hexColor = resourceHexMap[primaryResource] || "#3A2716";
  const borderClass = resourceBorderMap[primaryResource] || "border-l-primary-400";

  return (
    <div
      className={`relative overflow-hidden rounded-[5px] bg-[#170C0A] mb-3 border-l-4 ${borderClass}`}
    >
      {/* Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(180deg, ${hexColor}99 0%, ${hexColor}00 86%)`,
        }}
      />

      <div className="relative z-10 p-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <span className="text-primary-200 text-pc-caption font-sans">{type}</span>
          <span className="text-primary-100 text-pc-body font-sansBold">
            {passive.name}
          </span>
        </div>

        {/* Resource Info */}
        <div className="flex flex-wrap gap-3 text-pc-caption text-primary-100 font-sans mb-3">
          {resources.map((res, index) => (
            <div key={index} className="flex items-center gap-1">
              {res !== "없음" && (
                <>
                  <Image
                    src={`/assets/resource/${getEngName(res)}.webp`}
                    alt={res}
                    className="w-5 h-5"
                    width={20}
                    height={20}
                    loading="lazy"
                  />
                  <span>×{quantities[index] ?? quantities[0]}</span>
                  <span className="text-primary-200">{passive.activeCond}</span>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Effect */}
        <div className="text-pc-caption sm:text-pc-body text-primary-100 font-sans">
          <KeywordHighlighted text={passive.effect} />
        </div>
      </div>
    </div>
  );
};

export default PassiveCard;
