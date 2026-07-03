// 인격/에고 통합 유저 평가 게시판(`review_board`) 목록 조회 캐시 태그.
// GET /api/posts 의 목록 데이터는 (target_type, identity_id) 단위로 캐싱하고,
// 작성/수정/삭제/좋아요/신고 시 해당 태그를 무효화(revalidateTag)한다.
// identity 와 ego 는 id 공간이 겹칠 수 있으므로 반드시 target_type 을 키에 포함한다.
export type ReviewTargetType = "identity" | "ego";

export const reviewBoardTag = (
  targetType: ReviewTargetType | string,
  identityId: number | string
) => `review-board:${targetType}:${identityId}`;
