import type { ReviewTargetType } from "@/lib/boardCache";
import type { PopularPost, RecentPost } from "@/types/index";

/** 메인 "New Review" 기본 노출 수 */
export const DEFAULT_RECENT_LIMIT = 7;
/** 메인 추천 많은 리뷰(말풍선) 기본 노출 수 */
export const DEFAULT_POPULAR_LIMIT = 6;
/** 모바일(md 미만) 노출 수 — 최신·추천 모두. 조회는 기본 수 그대로 하고 나머지는 CSS로 숨김 */
export const MOBILE_REVIEW_COUNT = 3;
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
});
