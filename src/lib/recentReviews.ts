import type { ReviewTargetType } from "@/lib/boardCache";
import type { RecentPost } from "@/types/index";

/** 메인 "New Review" 기본 노출 수 */
export const DEFAULT_RECENT_LIMIT = 7;
/** 한 번에 조회 가능한 최대 수 */
export const MAX_RECENT_LIMIT = 20;

/** review_board 최신 리뷰 조회 행 (pg 는 BIGINT 를 문자열로 돌려줌) */
export interface RecentReviewRow {
  id: string | number;
  target_type: ReviewTargetType;
  identity_id: string | number;
  content: string;
  created_dt: string | Date;
}

/** ?limit 쿼리 → 1 ~ MAX_RECENT_LIMIT 정수 (없거나 잘못되면 기본값) */
export const parseRecentLimit = (raw: string | null): number => {
  const limit = Math.floor(Number(raw));
  if (!raw || !Number.isFinite(limit) || limit < 1) return DEFAULT_RECENT_LIMIT;
  return Math.min(limit, MAX_RECENT_LIMIT);
};

export const toRecentPost = (row: RecentReviewRow): RecentPost => ({
  id: String(row.id),
  targetType: row.target_type,
  targetId: Number(row.identity_id),
  content: row.content,
  created_at: new Date(row.created_dt).toISOString(),
});
