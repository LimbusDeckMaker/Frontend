"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface IdentityInfoBoxProps {
  character: string;
  name: string;
  affiliation: string;
  afterProfileImage: string;
  grade: number;
  season: number;
  releaseDate: string;
  obtainingMethod: string;
}

const gradeImg = [
  "/assets/common/1.webp",
  "/assets/common/2.webp",
  "/assets/common/3.webp",
];

const IdentityInfoBox = ({
  character,
  name,
  afterProfileImage,
  affiliation,
  grade,
  season,
  releaseDate,
  obtainingMethod,
}: IdentityInfoBoxProps) => {
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <div className="bg-primary-450 text-primary-100 w-full max-w-[274px] rounded-[5px] overflow-hidden">
      {/* 프로필 이미지 */}
      <div className="relative w-full aspect-square bg-primary-500">
        <Image
          src={afterProfileImage}
          alt={name}
          fill
          className="object-contain"
          sizes="274px"
          quality={50}
          loading="lazy"
          placeholder="blur"
          blurDataURL="/images/placeholder.jpg"
        />
      </div>

      {/* 이름 뱃지 */}
      <div className="px-3 py-3 flex flex-col items-center gap-2">
        <span className="inline-block bg-primary-400 px-3 py-1 rounded-[5px] text-pc-caption font-sansBold">
          {character}
        </span>
        <p className="text-center text-pc-body font-sansBold break-words leading-tight">
          {name}
        </p>
        {/* 등급 */}
        <div className="flex gap-0.5">
          {Array.from({ length: grade }).map((_, i) => (
            <Image
              key={i}
              src={gradeImg[i]}
              alt={`grade ${i + 1}`}
              width={20}
              height={20}
              className="w-5 h-5"
              loading="lazy"
            />
          ))}
        </div>
      </div>

      {/* 상세 정보 (토글) */}
      <button
        className="w-full text-center text-pc-caption text-primary-200 py-2 lg:hidden hover:bg-primary-400 transition-colors"
        onClick={() => setDetailOpen(!detailOpen)}
      >
        {detailOpen ? "접기 ▲" : "상세정보 ▼"}
      </button>

      <div
        className={cn(
          "px-3 pb-3 text-pc-caption font-sans flex flex-col gap-1",
          "lg:flex",
          !detailOpen && "hidden lg:flex"
        )}
      >
        <InfoRow label="소속" value={affiliation} />
        <InfoRow label="시즌" value={String(season)} />
        <InfoRow label="출시시기" value={releaseDate} />
        <p className="text-primary-200 text-center mt-1">{obtainingMethod}</p>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <p className="flex justify-between text-primary-200">
    <span className="text-primary-100">{label}</span>
    <span>{value}</span>
  </p>
);

export default IdentityInfoBox;
