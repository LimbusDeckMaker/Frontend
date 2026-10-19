"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FaThumbsUp } from "react-icons/fa";
import { getPopularPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import { DEFAULT_POPULAR_LIMIT } from "@/lib/recentReviews";

/** 시안 말풍선 배경 — 양 끝 밝은 금색(20%) → 가운데 갈색(30%) */
const PILL_GRADIENT =
  "bg-[linear-gradient(to_right,rgb(255_215_172/0.2),rgb(102_68_34/0.3)_25%,rgb(102_68_34/0.3)_75%,rgb(255_215_172/0.2))]";

/**
 * 메인 리뷰 오른쪽 — 추천 많은 리뷰 말풍선 (추천 수 + 본문). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * `--u`는 Review가 정의.
 * 말풍선: 왼쪽 위 67, 오른쪽 33.5(높이 절반), 왼쪽 아래 직각.
 * 오른쪽을 rounded-full(9999px)로 주면 반지름 합이 폭을 넘어 브라우저가 전체를 축소하므로 정확한 값 사용.
 */
const PopularReviewList = () => {
  const {
    data: reviews = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: POST_KEYS.popular(DEFAULT_POPULAR_LIMIT),
    queryFn: () => getPopularPosts(DEFAULT_POPULAR_LIMIT),
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const status = isLoading
    ? "로딩 중..."
    : error
      ? "리뷰를 불러올 수 없습니다."
      : reviews.length === 0
        ? "아직 추천받은 리뷰가 없습니다."
        : null;

  return (
    <ul className="box-content flex w-[calc(var(--u)*665)] shrink-0 flex-col gap-[calc(var(--u)*40)] pr-[calc(var(--u)*35)] pt-[calc(var(--u)*57)]">
      {status ? (
        <li className="flex h-[calc(var(--u)*67)] items-center pl-[calc(var(--u)*55)] font-pretendard-regular text-[calc(var(--u)*20)] text-primary-100/70">
          {status}
        </li>
      ) : (
        reviews.map((review) => (
          <li key={review.id}>
            <Link
              href={`/${review.targetType}/${review.targetId}`}
              className={`flex h-[calc(var(--u)*67)] items-center rounded-r-[calc(var(--u)*33.5)] rounded-tl-[calc(var(--u)*67)] border border-primary-100 pl-[calc(var(--u)*55)] pr-[calc(var(--u)*40)] font-pretendard-regular text-[calc(var(--u)*20)] transition-opacity hover:opacity-70 ${PILL_GRADIENT}`}
            >
              <FaThumbsUp
                aria-label="추천"
                className="h-[calc(var(--u)*16)] w-[calc(var(--u)*16)] shrink-0 text-primary-200"
              />
              <span className="ml-[calc(var(--u)*9)] w-[calc(var(--u)*51)] shrink-0 text-primary-200">
                {review.likes}
              </span>
              <span className="min-w-0 truncate text-primary-100">{review.content}</span>
            </Link>
          </li>
        ))
      )}
    </ul>
  );
};

export default PopularReviewList;
