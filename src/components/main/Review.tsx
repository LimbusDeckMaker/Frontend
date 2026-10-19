import RecentReviewList from "@/components/main/RecentReviewList";
import PopularReviewList from "@/components/main/PopularReviewList";

/**
 * 메인 리뷰 — 왼쪽 최신 리뷰 목록, 오른쪽 추천 많은 리뷰 말풍선.
 * 시안(1462×743 — 1440×721 박스 + 바깥 장식선 여백 11) 기준 px에 `--u`(= 컴포넌트 폭 / 1462)를 곱해 사용. 좁은 화면 하한 0.4px.
 * 박스 바깥 우상단·좌하단에 ㄱ자 장식선(박스에서 11 떨어짐).
 */
const Review = () => (
  <div className="w-full [--u:max(calc(100cqw/1462),0.4px)] [container-type:inline-size]">
    <div className="relative m-[calc(var(--u)*11)] flex border border-primary-100 bg-[#070402]">
      {/* 장식선 — 우상단 731×300, 좌하단 311×300 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[calc(var(--u)*11)] -top-[calc(var(--u)*11)] h-[calc(var(--u)*300)] w-[calc(var(--u)*731)] border-r border-t border-primary-100"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[calc(var(--u)*11)] -left-[calc(var(--u)*11)] h-[calc(var(--u)*300)] w-[calc(var(--u)*311)] border-b border-l border-primary-100"
      />

      {/* 최신 리뷰 */}
      <div className="min-w-0 flex-1 pb-[calc(var(--u)*38)] pl-[calc(var(--u)*50)] pt-[calc(var(--u)*50)]">
        <h2 className="font-pretendard-light text-[calc(var(--u)*108)] leading-none text-primary-200">
          New Review
        </h2>
        <RecentReviewList />
      </div>

      {/* 추천 많은 리뷰 */}
      <PopularReviewList />
    </div>
  </div>
);

export default Review;
