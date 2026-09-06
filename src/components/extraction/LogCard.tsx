"use client";

import Image from "next/image";
import type { LogEntry } from "@/zustand/useExtractionLogStore";
import {
  getGradeBadgePath,
  getSinnerImagePath,
} from "@/utils/extractionResultAssets";

interface LogCardProps {
  item: LogEntry;
}

const formatDrawnAt = (timestamp: number): string => {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}. ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** LOG 패널의 항목 1개 — 좌측 프로필 이미지(정사각, 없으면 검은 배경), 우측은 이름(전경) 아래 뽑은 시각·죄인 로고(배경) */
export const LogCard = ({ item }: LogCardProps) => {
  const gradeBadgeSrc = getGradeBadgePath(item);
  const sinnerImageSrc = getSinnerImagePath(item);

  return (
    <div className="relative flex h-[64px] overflow-hidden rounded-[5px] bg-primary-500 md:h-[90px]">
      <div className="relative aspect-square h-full shrink-0 bg-black">
        {item.profileImage && (
          <Image
            src={item.profileImage}
            alt={item.name}
            fill
            sizes="90px"
            className="select-none object-cover"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_75%,#170c0a_100%)]" />
      </div>

      <div className="relative min-w-0 flex-1 px-3 py-2">
        {sinnerImageSrc && (
          <div className="pointer-events-none absolute right-1 top-1/2 z-0 h-14 w-14 -translate-y-1/2 opacity-25">
            <Image
              src={sinnerImageSrc}
              alt=""
              fill
              sizes="60px"
              className="select-none object-contain"
            />
          </div>
        )}

        <span className="font-pretendard-bold pointer-events-none absolute bottom-1.5 z-0 text-lg text-primary-400 [text-shadow:1px_1px_0_rgba(0,0,0,1)]">
          {formatDrawnAt(item.drawnAt)}
        </span>

        <span className="font-pretendard-bold relative z-10 mt-1 block break-keep text-lg leading-[20px] text-amber-400 [text-shadow:1px_1px_0_rgba(0,0,0,1)]">
          {item.name}
        </span>
      </div>

      {gradeBadgeSrc && (
        <div className="absolute left-0.5 top-0.5 z-10 h-[20px] md:h-[26px]">
          <Image
            src={gradeBadgeSrc}
            alt="등급"
            width={60}
            height={20}
            className="h-full w-auto select-none"
          />
        </div>
      )}
    </div>
  );
};
