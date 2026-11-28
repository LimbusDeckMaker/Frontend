// 인격/에고 통합 유저 평가 게시판(`review_board`) 대상 타입.
// identity 와 ego 는 id 공간이 겹칠 수 있으므로 target_type 으로 반드시 구분한다.
// (리뷰 API가 백엔드로 이관되어 Next 서버 캐시 태그는 더 이상 쓰지 않는다.)
export type ReviewTargetType = "identity" | "ego";
