"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getRecentPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import { DEFAULT_RECENT_LIMIT, MOBILE_REVIEW_COUNT } from "@/lib/recentReviews";
import { formatReviewDate } from "@/utils/formatReviewDate";
import type { RecentPost } from "@/types/index";

/** 모바일: 날짜 위 / 본문 아래 두 줄. md 이상: 한 줄(날짜 + 본문) */
const ROW_CLASS =
  "flex flex-col items-start gap-[calc(var(--u)*5)] text-[calc(var(--u)*17)] leading-[1.25] md:h-[calc(var(--u)*72)] md:flex-row md:items-center md:gap-0 md:text-[calc(var(--u)*26)] md:leading-normal";

const RecentReviewStatus = ({ children }: { children: ReactNode }) => (
  <li className={`${ROW_CLASS} font-pretendard-regular text-primary-100/70`}>{children}</li>
);

/**
 * hover 리뷰 대상 이미지(md 이상) — Review 박스 오른쪽 절반을 덮고 왼쪽 끝은 투명 → 47.6%부터 불투명(시안 마스크).
 * absolute 기준은 Review 박스(relative). 박스 배경과 같은 색을 깔아 아래 추천 리뷰 말풍선을 가린다.
 * - identity(1920×1080): 원본 가로 25%~75%만 — 200% 폭 창을 가운데 정렬해 양옆 25%씩 잘라냄
 * - ego(정사각 CG): 원본 전체
 */
const ReviewHoverImage = ({
  targetType,
  image,
}: {
  targetType: RecentPost["targetType"];
  image: string;
}) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-1/2 overflow-hidden bg-[#070402] md:block"
  >
    <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_47.6%)]">
      {targetType === "identity" ? (
        <div className="absolute inset-y-0 -left-1/2 w-[200%]">
          <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
        </div>
      ) : (
        <Image src={image} alt="" fill sizes="50vw" className="object-contain" />
      )}
    </div>
  </div>
);

/**
 * 메인 "New Review" — 전체 대상 최신 리뷰 (작성일 + 본문, 길면 말줄임). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * md 이상: hover/focus 한 항목은 본문 강조 + 대상 이미지를 박스 오른쪽에 표시. 모바일: 본문 항상 강조, MOBILE_REVIEW_COUNT개만 노출.
 * `--u`는 Review가 정의. 상태와 무관하게 목록 높이를 유지해 박스 크기가 흔들리지 않게 함.
 */
const RecentReviewList = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const {
    data: reviews = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: POST_KEYS.recent(DEFAULT_RECENT_LIMIT),
    queryFn: () => getRecentPosts(DEFAULT_RECENT_LIMIT),
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const activeReview = reviews.find((review) => review.id === activeId);

  // 최소 높이 — 모바일 3줄(항목 47.5 × 3 + 간격 20 × 2 = 182.5) / md 이상 7줄(72 × DEFAULT_RECENT_LIMIT).
  // Tailwind JIT는 상수 보간 불가 — MOBILE_REVIEW_COUNT·DEFAULT_RECENT_LIMIT 변경 시 함께 변경
  return (
    <>
      <ul className="mt-[calc(var(--u)*46)] flex min-h-[calc(var(--u)*182.5)] flex-col gap-[calc(var(--u)*20)] md:mt-[calc(var(--u)*21)] md:block md:min-h-[calc(var(--u)*72*7)]">
        {isLoading ? (
          <RecentReviewStatus>로딩 중...</RecentReviewStatus>
        ) : error ? (
          <RecentReviewStatus>리뷰를 불러올 수 없습니다.</RecentReviewStatus>
        ) : reviews.length === 0 ? (
          <RecentReviewStatus>아직 작성된 리뷰가 없습니다.</RecentReviewStatus>
        ) : (
          reviews.map((review, index) => {
            const isActive = review.id === activeId;
            return (
              <li
                key={review.id}
                className={index >= MOBILE_REVIEW_COUNT ? "hidden md:block" : undefined}
              >
                <Link
                  href={`/${review.targetType}/${review.targetId}`}
                  className={ROW_CLASS}
                  onMouseEnter={() => setActiveId(review.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(review.id)}
                  onBlur={() => setActiveId(null)}
                >
                  <span className="shrink-0 font-pretendard-regular text-primary-100 md:w-[calc(var(--u)*193)]">
                    {formatReviewDate(review.created_at)}
                  </span>
                  <span
                    className={`w-full min-w-0 truncate font-pretendard-bold text-primary-100 md:w-auto ${
                      isActive ? "" : "md:font-pretendard-regular md:text-primary-200"
                    }`}
                  >
                    {review.content}
                  </span>
                </Link>
              </li>
            );
          })
        )}
      </ul>

      {activeReview?.image && (
        <ReviewHoverImage targetType={activeReview.targetType} image={activeReview.image} />
      )}
    </>
  );
};

export default RecentReviewList;
