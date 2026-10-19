"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getRecentPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import { DEFAULT_RECENT_LIMIT } from "@/lib/recentReviews";
import { formatReviewDate } from "@/utils/formatReviewDate";

const ROW_CLASS =
  "flex h-[calc(var(--u)*72)] items-center font-pretendard-regular text-[calc(var(--u)*26)]";

const RecentReviewStatus = ({ children }: { children: ReactNode }) => (
  <li className={`${ROW_CLASS} text-primary-100/70`}>{children}</li>
);

/**
 * 메인 "New Review" 왼쪽 — 전체 대상 최신 리뷰 (작성일 + 본문, 길면 말줄임). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * `--u`는 Review가 정의. 상태와 무관하게 7줄 높이를 유지해 박스 크기가 흔들리지 않게 함.
 */
const RecentReviewList = () => {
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

  // min-h의 7 = DEFAULT_RECENT_LIMIT (Tailwind JIT는 상수 보간 불가 — 함께 변경)
  return (
    <ul className="mt-[calc(var(--u)*21)] min-h-[calc(var(--u)*72*7)]">
      {isLoading ? (
        <RecentReviewStatus>로딩 중...</RecentReviewStatus>
      ) : error ? (
        <RecentReviewStatus>리뷰를 불러올 수 없습니다.</RecentReviewStatus>
      ) : reviews.length === 0 ? (
        <RecentReviewStatus>아직 작성된 리뷰가 없습니다.</RecentReviewStatus>
      ) : (
        reviews.map((review) => (
          <li key={review.id}>
            <Link
              href={`/${review.targetType}/${review.targetId}`}
              className={`${ROW_CLASS} transition-opacity hover:opacity-70`}
            >
              <span className="w-[calc(var(--u)*193)] shrink-0 text-primary-100">
                {formatReviewDate(review.created_at)}
              </span>
              <span className="min-w-0 truncate text-primary-200">{review.content}</span>
            </Link>
          </li>
        ))
      )}
    </ul>
  );
};

export default RecentReviewList;
