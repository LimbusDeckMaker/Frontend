import type { ReviewTargetType } from "@/lib/boardCache";
import type { PopularPost, RecentPost } from "@/types/index";

/** 메인 "New Review" 기본 노출 수 */
export const DEFAULT_RECENT_LIMIT = 7;
/** 메인 추천 많은 리뷰(말풍선) 기본 노출 수 */
export const DEFAULT_POPULAR_LIMIT = 6;
/** 모바일(md 미만) 노출 수 — 최신·추천 모두. 조회는 기본 수 그대로 하고 나머지는 CSS로 숨김 */
export const MOBILE_REVIEW_COUNT = 3;
/** 메인 추천 많은 리뷰가 하나씩 올라오는 간격(ms) — review-rise 애니메이션(450ms)보다 길게 */
export const POPULAR_REVEAL_INTERVAL_MS = 1000;
/** 메인 추천 많은 리뷰 최대 조회 횟수 — DEFAULT_POPULAR_LIMIT 개씩 이만큼 조회 후 멈춤 */
export const POPULAR_MAX_PAGES = 5;
/** 메인 추천 많은 리뷰 총 노출 수 상한 */
export const POPULAR_TOTAL_COUNT = DEFAULT_POPULAR_LIMIT * POPULAR_MAX_PAGES;
/** 한 번에 조회 가능한 최대 수 */
export const MAX_RECENT_LIMIT = 20;
/** 최신 리뷰 대상 이름 최대 글자 수(md 이상) — 넘으면 말줄임 */
export const RECENT_NAME_MAX_CHARS = 24;

/** 글자(코드포인트) 수 기준으로 자르고 넘치면 말줄임표를 붙임 */
export const truncateChars = (text: string, maxChars: number): string => {
  const chars = Array.from(text);
  return chars.length > maxChars
    ? `${chars.slice(0, maxChars).join("")}…`
    : text;
};

/** review_board 최신 리뷰 조회 행 (pg 는 BIGINT 를 문자열로 돌려줌) */
export interface RecentReviewRow {
  id: string | number;
  target_type: ReviewTargetType;
  identity_id: string | number;
  /** 대상 이름 (조회 시 JOIN — identity.name / ego.name). 대상 행이 없으면 null */
  name: string | null;
  /** 대상 대표 이미지 URL (조회 시 JOIN — identity.before_image / ego.image) */
  image: string | null;
  created_dt: string | Date;
}

/** review_board 추천 많은 리뷰 조회 행 */
export interface PopularReviewRow {
  id: string | number;
  target_type: ReviewTargetType;
  identity_id: string | number;
  content: string;
  like_count: string | number;
  /** 대상 대표 이미지 URL (조회 시 JOIN — identity.before_image / ego.image) */
  image: string | null;
}

/** ?limit 쿼리 → 1 ~ MAX_RECENT_LIMIT 정수 (없거나 잘못되면 fallback) */
export const parseRecentLimit = (
  raw: string | null,
  fallback: number = DEFAULT_RECENT_LIMIT
): number => {
  const limit = Math.floor(Number(raw));
  if (!raw || !Number.isFinite(limit) || limit < 1) return fallback;
  return Math.min(limit, MAX_RECENT_LIMIT);
};

/** ?offset 쿼리 → 0 이상 정수 (없거나 잘못되면 0) */
export const parseRecentOffset = (raw: string | null): number => {
  const offset = Math.floor(Number(raw));
  return raw && Number.isFinite(offset) && offset > 0 ? offset : 0;
};

/**
 * 등장 순서(최신순, 페이지 이어붙임)에서 id 중복을 제거하고 먼저 revealedCount 개를 꺼낸 뒤 마지막 limit 개만 반환.
 * 마지막에 등장한 리뷰가 맨 아래 — 넘치면 먼저 등장한 것(위)부터 밀려남.
 */
export const getRevealedReviews = <T extends { id: string }>(
  sequence: T[],
  revealedCount: number,
  limit: number
): T[] => {
  const byId = new Map<string, T>();
  sequence.forEach((review) => {
    if (!byId.has(review.id)) byId.set(review.id, review);
  });
  return [...byId.values()].slice(0, revealedCount).slice(-limit);
};

export const toRecentPost = (row: RecentReviewRow): RecentPost => ({
  id: String(row.id),
  targetType: row.target_type,
  targetId: Number(row.identity_id),
  name: row.name ?? "",
  image: row.image || null,
  created_at: new Date(row.created_dt).toISOString(),
});

export const toPopularPost = (row: PopularReviewRow): PopularPost => ({
  id: String(row.id),
  targetType: row.target_type,
  targetId: Number(row.identity_id),
  content: row.content,
  likes: Number(row.like_count),
  image: row.image || null,
});
