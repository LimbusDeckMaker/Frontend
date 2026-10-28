"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FaThumbsUp } from "react-icons/fa";
import { getPopularPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import { DEFAULT_POPULAR_LIMIT, MOBILE_REVIEW_COUNT } from "@/lib/recentReviews";

/** 시안 말풍선 배경 — 양 끝 밝은 금색(20%) → 가운데 갈색(30%) */
const PILL_GRADIENT =
  "bg-[linear-gradient(to_right,rgb(255_215_172/0.2),rgb(102_68_34/0.3)_25%,rgb(102_68_34/0.3)_75%,rgb(255_215_172/0.2))]";

/**
 * 메인 리뷰 추천 많은 리뷰 (추천 수 + 본문). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * `--u`는 Review가 정의.
 * - 모바일: 최신 리뷰 아래 사각 줄 332×47, MOBILE_REVIEW_COUNT개만 노출.
 * - md 이상: 오른쪽 말풍선 — 왼쪽 위 67, 오른쪽 33.5(높이 절반), 왼쪽 아래 직각.
 *   오른쪽을 rounded-full(9999px)로 주면 반지름 합이 폭을 넘어 브라우저가 전체를 축소하므로 정확한 값 사용.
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
    <ul className="box-content flex flex-col gap-[calc(var(--u)*20)] px-[calc(var(--u)*9)] pb-[calc(var(--u)*34)] md:w-[calc(var(--u)*665)] md:shrink-0 md:gap-[calc(var(--u)*40)] md:pb-0 md:pl-0 md:pr-[calc(var(--u)*35)] md:pt-[calc(var(--u)*57)]">
      {status ? (
        <li className="flex h-[calc(var(--u)*47)] items-center pl-[calc(var(--u)*14)] font-pretendard-regular text-[calc(var(--u)*17)] text-primary-100/70 md:h-[calc(var(--u)*67)] md:pl-[calc(var(--u)*55)] md:text-[calc(var(--u)*20)]">
          {status}
        </li>
      ) : (
        reviews.map((review, index) => (
          <li
            key={review.id}
            className={index >= MOBILE_REVIEW_COUNT ? "hidden md:block" : undefined}
          >
            <Link
              href={`/${review.targetType}/${review.targetId}`}
              className={`flex h-[calc(var(--u)*47)] items-center border border-primary-100 px-[calc(var(--u)*14)] font-pretendard-regular text-[calc(var(--u)*17)] transition-opacity hover:opacity-70 md:h-[calc(var(--u)*67)] md:rounded-r-[calc(var(--u)*33.5)] md:rounded-tl-[calc(var(--u)*67)] md:pl-[calc(var(--u)*55)] md:pr-[calc(var(--u)*40)] md:text-[calc(var(--u)*20)] ${PILL_GRADIENT}`}
            >
              <FaThumbsUp
                aria-label="추천"
                className="h-[calc(var(--u)*16)] w-[calc(var(--u)*16)] shrink-0 text-primary-200"
              />
              <span className="ml-[calc(var(--u)*6)] w-[calc(var(--u)*40)] shrink-0 text-primary-200 md:ml-[calc(var(--u)*9)] md:w-[calc(var(--u)*51)]">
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
