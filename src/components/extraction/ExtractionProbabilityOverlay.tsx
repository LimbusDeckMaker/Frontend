"use client";

import Image from "next/image";
import type { MouseEvent } from "react";

const MADNESS_DANTE_IMAGE = `/assets/extraction/information/${encodeURIComponent("광기 단테.png")}`;

interface ExtractionProbabilityOverlayProps {
  /** 오버레이 닫기(배경 클릭 시 실행) */
  onClose: () => void;
}

/** 확률표 오버레이 — 추출 전 스테이지 위에 1회/10회 추출 확률표 이미지 표시 */
export const ExtractionProbabilityOverlay = ({
  onClose,
}: ExtractionProbabilityOverlayProps) => {
  const handleClose = (e: MouseEvent) => {
    e.stopPropagation();
    onClose();
  };

  return (
    <div
      onClick={handleClose}
      className="absolute inset-0 z-40 flex cursor-default flex-col items-center justify-start gap-6 overflow-y-auto bg-primary-500/80 px-4 py-8 md:flex-row md:items-center md:justify-between md:overflow-visible md:px-0 md:py-0 md:pr-[3%]"
    >
      {/* 확률표 — 모바일: 상단 / 웹: 우측 */}
      <div className="order-1 flex w-[81%] max-w-[460px] shrink-0 flex-col items-start gap-2 md:order-2 md:w-[37%]">
        <span className="font-pretendard-bold text-lg text-primary-200">
          1회 추출 기준
        </span>
        <div className="relative aspect-[460/209] w-full">
          <Image
            src="/assets/extraction/information/1.png"
            alt="1회 추출 확률표"
            fill
            sizes="460px"
            className="select-none object-contain"
          />
        </div>

        <span className="font-pretendard-bold mt-6 text-lg text-primary-200">
          10회 추출 기준
        </span>
        <div className="relative aspect-[460/173] w-full">
          <Image
            src="/assets/extraction/information/10.png"
            alt="10회 추출 확률표"
            fill
            sizes="460px"
            className="select-none object-contain"
          />
        </div>

        <p className="font-pretendard-bold mt-6 w-full text-left text-lg text-primary-300">
          ※아나운서는 추출되지 않습니다.
        </p>
      </div>

      {/* 광기 단테 — 모바일: 확률표 아래 / 웹: 좌측 남은 영역 가운데 */}
      <div className="pointer-events-none order-2 flex w-[70%] items-center justify-center md:order-1 md:h-full md:w-[60%]">
        <div className="relative h-40 w-full md:h-[70%]">
          <Image
            src={MADNESS_DANTE_IMAGE}
            alt=""
            fill
            sizes="(min-width: 768px) 60vw, 70vw"
            className="select-none object-contain"
          />
        </div>
      </div>
    </div>
  );
};
