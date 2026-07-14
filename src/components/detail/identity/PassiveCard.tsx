import React from "react";
import KeywordHighlightedFiltered from "../KeywordHighlightedFiltered";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";

interface PassiveCardProps {
  type: string; // 패시브, 서포트 패시브
  passive: Passive;
  keywords: string[];
}

interface Passive {
  name: string;
  isMain: boolean;
  resource: string;
  resQuantity: number;
  activeCond: string;
  effect: string;
}

const PassiveCard = ({ type, passive, keywords }: PassiveCardProps) => {
  const getEngName = useGetEngName();
  const resources = (passive.resource ?? "")
    .split(",")
    .map((res) => res.trim())
    .filter((res) => res.length > 0);

  const quantities =
    passive.resQuantity >= 10
      ? [Math.floor(passive.resQuantity / 10), passive.resQuantity % 10]
      : [passive.resQuantity];

  const isSupportPassive = type === "Support Passive";

  return (
    <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-primary-400 to-primary-450 px-4 py-4 font-pretendard-regular sm:px-5">
      {isSupportPassive ? (
        <span
          className="pointer-events-none absolute bottom-0 right-0 z-0 select-none font-sansBold text-[48px] leading-none text-primary-100 opacity-[0.05] sm:text-[72px]"
          aria-hidden
        >
          SUPPORT
        </span>
      ) : null}
      <div className="relative z-[1] flex flex-wrap items-center gap-x-2 gap-y-2 pb-2 lg:pb-4">
        <span className="inline-flex flex-wrap items-baseline gap-x-2">
          <span className="font-sansBold text-[20px] text-primary-100">{type}</span>
          <span className="font-sans text-[20px] font-medium">{passive.name}</span>
        </span>
        {resources.map((res, index) =>
          res !== "없음" ? (
            <span
              key={index}
              className="inline-flex items-center gap-1 font-sansBold text-base"
            >
              <Image
                src={`/assets/resource/${getEngName(res)}.webp`}
                alt="resourceImg"
                className="mb-0.5 inline-block h-[1.3em] w-auto"
                width={1024}
                height={1024}
                quality={10}
                loading="lazy"
              />
              <span>X</span>
              <span>{quantities[index] ?? quantities[0]}</span>
              <span>{passive.activeCond}</span>
            </span>
          ) : null
        )}
      </div>
      <div className="relative z-[1] text-sm sm:text-base">
        <KeywordHighlightedFiltered text={passive.effect} keywords={keywords} />
      </div>
    </div>
  );
};

export default PassiveCard;
