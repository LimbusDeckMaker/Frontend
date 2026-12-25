"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getRecentPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import {
  DEFAULT_RECENT_LIMIT,
  MOBILE_REVIEW_COUNT,
  RECENT_NAME_MAX_CHARS,
  truncateChars,
} from "@/lib/recentReviews";
import { formatReviewDate } from "@/utils/formatReviewDate";
import { MD_UP_MEDIA, usePreloadImages } from "@/hooks/usePreloadImages";
import ReviewHoverImage from "@/components/main/review/ReviewHoverImage";
import { useSectionView } from "@/hooks/useSectionView";
import { trackEvent } from "@/lib/analytics";

/** 모바일: 날짜 위 / 본문 아래 두 줄. md 이상: 한 줄(날짜 + 본문) */
const ROW_CLASS =
  "flex flex-col items-start gap-[calc(var(--u)*5)] text-[calc(var(--u)*17)] leading-[1.25] md:h-[calc(var(--u)*72)] md:flex-row md:items-center md:gap-0 md:text-[calc(var(--u)*26)] md:leading-normal";

const RecentReviewStatus = ({ children }: { children: ReactNode }) => (
  <li className={`${ROW_CLASS} font-pretendard-regular text-primary-100/70`}>{children}</li>
);

const subscribeMdUp = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(MD_UP_MEDIA);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
};

/** md 이상 여부 — 서버/하이드레이션 시점은 false(전체 이름) */
const useIsMdUp = () =>
  useSyncExternalStore(
    subscribeMdUp,
    () => window.matchMedia(MD_UP_MEDIA).matches,
    () => false
  );

/**
 * 메인 "New Review" — 전체 대상 최신 리뷰 (작성일 + 리뷰 대상 이름, 길면 말줄임). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * md 이상: hover/focus 한 항목은 본문 강조 + 대상 이미지를 박스 오른쪽에 표시. 모바일: 본문 항상 강조, MOBILE_REVIEW_COUNT개만 노출.
 * `--u`는 Review가 정의. 상태와 무관하게 목록 높이를 유지해 박스 크기가 흔들리지 않게 함.
 */
const RecentReviewList = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const isMdUp = useIsMdUp();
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
  usePreloadImages(reviews.map((review) => review.image));
  const sectionRef = useSectionView<HTMLUListElement>(
    "review_recent",
    !isLoading && !error && reviews.length > 0
  );

  // 최소 높이 — 모바일 3줄(항목 47.5 × 3 + 간격 20 × 2 = 182.5) / md 이상 7줄(72 × DEFAULT_RECENT_LIMIT).
  // Tailwind JIT는 상수 보간 불가 — MOBILE_REVIEW_COUNT·DEFAULT_RECENT_LIMIT 변경 시 함께 변경
  return (
    <>
      <ul ref={sectionRef} className="mt-[calc(var(--u)*46)] flex min-h-[calc(var(--u)*182.5)] flex-col gap-[calc(var(--u)*20)] md:mt-[calc(var(--u)*21)] md:block md:min-h-[calc(var(--u)*72*7)]">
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
                  href={`/${review.targetType}/${review.targetId}?tab=review`}
                  className={ROW_CLASS}
                  onClick={() =>
                    trackEvent("review_click", {
                      list_name: "recent",
                      content_type: review.targetType,
                      content_id: String(review.targetId),
                    })
                  }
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
                    {isMdUp ? truncateChars(review.name, RECENT_NAME_MAX_CHARS) : review.name}
                  </span>
                </Link>
              </li>
            );
          })
        )}
      </ul>

      {activeReview?.image && (
        <ReviewHoverImage
          key={activeReview.image}
          targetType={activeReview.targetType}
          image={activeReview.image}
        />
      )}
    </>
  );
};

export default RecentReviewList;
