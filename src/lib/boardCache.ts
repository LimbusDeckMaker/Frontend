// 인격/에고 통합 유저 평가 게시판(`review_board`) 목록 조회 캐시 태그.
// GET /api/posts 의 목록 데이터는 (target_type, identity_id) 단위로 캐싱하고,
// 작성/수정/삭제/좋아요/신고 시 해당 태그를 무효화(revalidateTag)한다.
// identity 와 ego 는 id 공간이 겹칠 수 있으므로 반드시 target_type 을 키에 포함한다.
export type ReviewTargetType = "identity" | "ego";

/**
 * 전체 대상 최신 리뷰 목록(GET /api/posts/recent) 캐시 태그.
 * 목록이 바뀌는 작성/수정(본문 표시)/삭제/신고(블라인드) 시 함께 무효화한다. (좋아요는 목록 항목에 영향 없음)
 */
export const RECENT_REVIEW_BOARD_TAG = "review-board:recent";

export const reviewBoardTag = (
  targetType: ReviewTargetType | string,
  identityId: number | string
) => `review-board:${targetType}:${identityId}`;
