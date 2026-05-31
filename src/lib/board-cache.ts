// 인격 유저 평가 게시판(`identity_board`) 목록 조회 캐시 태그.
// GET /api/posts 의 공통 데이터(글 본문/좋아요 수)는 인격 단위로 캐싱하고,
// 작성/수정/삭제/좋아요/신고 시 해당 인격 태그를 무효화(revalidateTag)한다.
export const identityBoardTag = (identityId: number | string) =>
  `identity-board:${identityId}`;
