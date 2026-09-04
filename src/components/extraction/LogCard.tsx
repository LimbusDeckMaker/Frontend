"use client";

import Image from "next/image";
import type { DrawResultItem } from "@/api/extractionApi";
import {
  getGradeBadgePath,
  getSinnerImagePath,
} from "@/utils/extractionResultAssets";

interface LogCardProps {
  item: DrawResultItem;
}

/** LOG 패널의 항목 1개 — 프로필 이미지(없으면 검은 배경) 위에 등급 배지 · 이름 · 죄인 로고를 표시 */
export const LogCard = ({ item }: LogCardProps) => {
  const gradeBadgeSrc = getGradeBadgePath(item);
  const sinnerImageSrc = getSinnerImagePath(item);

  return (
    <div className="relative flex h-[64px] items-end overflow-hidden rounded border border-primary-200 bg-black md:h-[90px]">
      {item.profileImage && (
        <Image
          src={item.profileImage}
          alt={item.name}
          fill
          sizes="400px"
          className="select-none object-cover"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />

      {gradeBadgeSrc && (
        <div className="absolute left-2 top-2 z-10 h-[20px] md:h-[26px]">
          <Image
            src={gradeBadgeSrc}
            alt="등급"
            width={60}
            height={20}
            className="h-full w-auto select-none"
          />
        </div>
      )}

      <span className="relative z-10 mb-2 ml-3 mr-12 max-w-[65%] break-keep font-pretendard-bold text-sm leading-tight text-amber-400 md:text-lg">
        {item.name}
      </span>

      {sinnerImageSrc && (
        <div className="absolute right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 md:h-12 md:w-12">
          <Image
            src={sinnerImageSrc}
            alt={item.sinnerName}
            fill
            sizes="60px"
            className="select-none object-contain"
          />
        </div>
      )}
    </div>
  );
};
