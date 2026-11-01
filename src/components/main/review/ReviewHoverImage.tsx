"use client";

import { useState } from "react";
import Image from "next/image";
import type { RecentPost } from "@/types/index";

/**
 * hover 리뷰 대상 이미지(md 이상) — Review 박스 한쪽 절반을 덮고 박스 안쪽 끝은 투명 → 47.6%부터 불투명(시안 마스크).
 * - side="right"(최신 리뷰 hover): 오른쪽 절반 — 박스 배경과 같은 색을 깔아 아래 추천 리뷰 말풍선을 가린다.
 * - side="left"(추천 리뷰 hover): 왼쪽 절반 — 최신 리뷰 목록 위를 덮는다.
 * absolute 기준은 Review 박스(relative).
 * 이미지 로드 전에는 패널 전체를 투명하게 둬 아래 목록이 빈 패널에 가려지지 않게 함(이미지별 key로 다시 마운트).
 * - identity(1920×1080): 원본 가로 25%~75%만 — 200% 폭 창을 가운데 정렬해 양옆 25%씩 잘라냄
 * - ego(정사각 CG): 원본 전체
 */
const SIDE_CLASS = {
  right: { panel: "right-0", mask: "[mask-image:linear-gradient(to_right,transparent,black_47.6%)]" },
  left: { panel: "left-0", mask: "[mask-image:linear-gradient(to_left,transparent,black_47.6%)]" },
} as const;

const ReviewHoverImage = ({
  targetType,
  image,
  side = "right",
}: {
  targetType: RecentPost["targetType"];
  image: string;
  side?: keyof typeof SIDE_CLASS;
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const handleLoad = () => setIsLoaded(true);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 ${SIDE_CLASS[side].panel} z-10 hidden w-1/2 overflow-hidden bg-[#070402] transition-opacity duration-200 md:block ${
        isLoaded ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className={`absolute inset-0 ${SIDE_CLASS[side].mask}`}>
        {targetType === "identity" ? (
          <div className="absolute inset-y-0 -left-1/2 w-[200%]">
            <Image src={image} alt="" fill sizes="100vw" className="object-cover" onLoad={handleLoad} />
          </div>
        ) : (
          <Image src={image} alt="" fill sizes="50vw" className="object-contain" onLoad={handleLoad} />
        )}
      </div>
    </div>
  );
};

export default ReviewHoverImage;
