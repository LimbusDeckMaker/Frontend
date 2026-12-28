"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FaThumbsUp } from "react-icons/fa";
import { getPopularPosts } from "@/api/postsApi";
import { POST_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import {
  DEFAULT_POPULAR_LIMIT,
  MOBILE_REVIEW_COUNT,
  POPULAR_MAX_PAGES,
  POPULAR_REVEAL_INTERVAL_MS,
  POPULAR_TOTAL_COUNT,
  getRevealedReviews,
} from "@/lib/recentReviews";
import { usePreloadImages } from "@/hooks/usePreloadImages";
import ReviewHoverImage from "@/components/main/review/ReviewHoverImage";
import type { PopularPost } from "@/types/index";
import { useSectionView } from "@/hooks/useSectionView";
import { trackEvent } from "@/lib/analytics";

/** 시안 말풍선 배경 — 양 끝 밝은 금색(20%) → 가운데 갈색(30%) */
const PILL_GRADIENT =
  "bg-[linear-gradient(to_right,rgb(255_215_172/0.2),rgb(102_68_34/0.3)_25%,rgb(102_68_34/0.3)_75%,rgb(255_215_172/0.2))]";

/** 요소가 화면에 보이는 동안만 true — 리뷰 순차 등장을 보일 때만 진행하기 위함 */
const useIsInView = (ref: RefObject<HTMLElement | null>) => {
  const [isInView, setIsInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return isInView;
};

/**
 * 메인 리뷰 추천 많은 리뷰 (추천 수 + 본문). 클릭 시 /{targetType}/{targetId} 상세로 이동.
 * `--u`는 Review가 정의.
 * 빈 화면에서 시작해, 섹션이 화면에 보이면 추천 많은 순으로 하나씩(POPULAR_REVEAL_INTERVAL_MS 간격) 아래에서 올림.
 * 올라올 때마다 채팅창처럼 전체가 한 칸씩 위로 밀림(아래 정렬). 새 줄은 떠오르며 나타나고, 줄이 차면 맨 위 줄은 흐려지며 클립 영역 위로 밀려나감.
 * 처음 DEFAULT_POPULAR_LIMIT개가 다 올라오면 다음 DEFAULT_POPULAR_LIMIT개(offset)를 조회해 이어가고, 최대 POPULAR_MAX_PAGES번(POPULAR_TOTAL_COUNT개) 조회 후 멈춤.
 * - 모바일: 최신 리뷰 아래 332×47, 아래쪽 MOBILE_REVIEW_COUNT개만 노출. 모양은 md 이상과 동일(높이에 맞춘 말풍선).
 * - md 이상: 오른쪽 말풍선 — 왼쪽 위 67, 오른쪽 33.5(높이 절반), 왼쪽 아래 직각. hover/focus 한 항목은 대상 이미지를 박스 왼쪽(최신 리뷰 위)에 표시.
 *   오른쪽을 rounded-full(9999px)로 주면 반지름 합이 폭을 넘어 브라우저가 전체를 축소하므로 정확한 값 사용.
 */
const PopularReviewList = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  /** 화면에 올라온 리뷰 수(추천 많은 순) */
  const [revealedCount, setRevealedCount] = useState(0);
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: POST_KEYS.popular(DEFAULT_POPULAR_LIMIT),
    queryFn: ({ pageParam }) => getPopularPosts(DEFAULT_POPULAR_LIMIT, pageParam),
    initialPageParam: 0,
    // 마지막 페이지가 덜 차면 더 없음 — 아니면 POPULAR_MAX_PAGES번까지만
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < DEFAULT_POPULAR_LIMIT || allPages.length >= POPULAR_MAX_PAGES
        ? undefined
        : allPages.length * DEFAULT_POPULAR_LIMIT,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  /** 등장 순서(추천 많은 순) — 페이지 사이 중복 제거, 최대 POPULAR_TOTAL_COUNT개 */
  const sequence = useMemo<PopularPost[]>(
    () => getRevealedReviews((data?.pages ?? []).flat(), POPULAR_TOTAL_COUNT, POPULAR_TOTAL_COUNT),
    [data]
  );

  const status = isLoading
    ? "로딩 중..."
    : error
      ? "리뷰를 불러올 수 없습니다."
      : sequence.length === 0
        ? "아직 추천받은 리뷰가 없습니다."
        : null;

  // 행은 1초마다 새로 만들어지므로 고정 요소인 목록 바깥 div를 관찰
  const listRef = useSectionView<HTMLDivElement>(
    "review_popular",
    status === null && revealedCount > 0
  );
  const isInView = useIsInView(listRef);

  // 받은 리뷰를 다 올렸을 때만 다음 페이지 조회 (실패 시 재시도 루프 방지)
  useEffect(() => {
    if (revealedCount < sequence.length || !hasNextPage || isFetchingNextPage || isFetchNextPageError)
      return;
    void fetchNextPage();
  }, [revealedCount, sequence.length, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  // 순차 등장 — 보이는 동안만 진행(첫 항목은 바로). 다음 페이지 대기 중이거나 다 보이면 멈춤
  useEffect(() => {
    if (!isInView || revealedCount >= sequence.length) return;
    const timer = setTimeout(
      () => setRevealedCount((count) => count + 1),
      revealedCount === 0 ? 0 : POPULAR_REVEAL_INTERVAL_MS
    );
    return () => clearTimeout(timer);
  }, [isInView, revealedCount, sequence.length]);

  const reviews = useMemo(
    // +1: 밀려나가는 맨 위 줄 — 아래 정렬이라 평소엔 클립 영역 위에 있고, 한 칸 올라가는 동안만 보였다가 사라짐
    () => getRevealedReviews(sequence, revealedCount, DEFAULT_POPULAR_LIMIT + 1),
    [sequence, revealedCount]
  );

  const activeReview = reviews.find((review) => review.id === activeId);
  usePreloadImages(reviews.map((review) => review.image));

  // 클립 영역 높이 — 모바일 3줄(--slot 67 × 3 − 위쪽 간격 20 = 181) / md 이상 6줄(107 × 6 − 40 = 602). 넘친 줄은 위로 잘림.
  // --slot = 위쪽 간격 + 한 줄 높이(review-rise 키프레임이 사용). Tailwind JIT는 상수 보간 불가 — MOBILE_REVIEW_COUNT·DEFAULT_POPULAR_LIMIT 변경 시 함께 변경
  return (
    <>
      <div className="box-content px-[calc(var(--u)*9)] pb-[calc(var(--u)*34)] md:w-[calc(var(--u)*665)] md:shrink-0 md:pb-0 md:pl-0 md:pr-[calc(var(--u)*35)] md:pt-[calc(var(--u)*57)]">
        <div
          ref={listRef}
          className={`flex h-[calc(var(--u)*181)] flex-col overflow-hidden [--slot:calc(var(--u)*67)] md:h-[calc(var(--u)*602)] md:[--slot:calc(var(--u)*107)] ${
            reviews.length > 0 ? "justify-end" : ""
          }`}
        >
          <ul
            key={revealedCount}
            className={revealedCount > 0 ? "motion-safe:animate-review-rise" : undefined}
          >
            {status ? (
              <li className="flex h-[calc(var(--u)*47)] items-center pl-[calc(var(--u)*38)] font-pretendard-regular text-[calc(var(--u)*17)] text-primary-100/70 md:h-[calc(var(--u)*67)] md:pl-[calc(var(--u)*55)] md:text-[calc(var(--u)*20)]">
                {status}
              </li>
            ) : (
              reviews.map((review, index) => {
                // 밀려나가는 줄 — md 이상: 넘친 맨 위 줄 / 모바일: 보이는 MOBILE_REVIEW_COUNT줄 바로 위 줄
                const mobileOutgoingIndex = reviews.length - MOBILE_REVIEW_COUNT - 1;
                const isMdOutgoing = reviews.length > DEFAULT_POPULAR_LIMIT && index === 0;
                const isEntering = index === reviews.length - 1;
                const rowClass = [
                  index < mobileOutgoingIndex ? "hidden md:flex" : "flex",
                  index === mobileOutgoingIndex && "max-md:motion-safe:animate-review-fade-out",
                  isMdOutgoing && "md:motion-safe:animate-review-fade-out",
                  isEntering && "motion-safe:animate-review-fade-in",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li key={review.id} className={`${rowClass} h-[var(--slot)] flex-col justify-end`}>
                    <Link
                      href={`/${review.targetType}/${review.targetId}`}
                      tabIndex={isMdOutgoing ? -1 : undefined}
                      aria-hidden={isMdOutgoing || undefined}
                      className={`flex h-[calc(var(--u)*47)] items-center rounded-r-[calc(var(--u)*23.5)] rounded-tl-[calc(var(--u)*47)] border border-primary-100 pl-[calc(var(--u)*38)] pr-[calc(var(--u)*28)] font-pretendard-regular text-[calc(var(--u)*17)] transition-opacity hover:opacity-70 md:h-[calc(var(--u)*67)] md:rounded-r-[calc(var(--u)*33.5)] md:rounded-tl-[calc(var(--u)*67)] md:pl-[calc(var(--u)*55)] md:pr-[calc(var(--u)*40)] md:text-[calc(var(--u)*20)] ${PILL_GRADIENT}`}
                      onClick={() =>
                        trackEvent("review_click", {
                          list_name: "popular",
                          content_type: review.targetType,
                          content_id: String(review.targetId),
                        })
                      }
                      onMouseEnter={() => setActiveId(review.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(review.id)}
                      onBlur={() => setActiveId(null)}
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
                );
              })
            )}
          </ul>
        </div>
      </div>

      {activeReview?.image && (
        <ReviewHoverImage
          key={activeReview.image}
          targetType={activeReview.targetType}
          image={activeReview.image}
          side="left"
        />
      )}
    </>
  );
};

export default PopularReviewList;
