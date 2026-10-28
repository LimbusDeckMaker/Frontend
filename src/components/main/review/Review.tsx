import RecentReviewList from "@/components/main/review/RecentReviewList";
import PopularReviewList from "@/components/main/review/PopularReviewList";

/**
 * 메인 리뷰 — 최신 리뷰 목록 + 추천 많은 리뷰 말풍선. 모바일은 세로(위 최신 / 아래 추천), md 이상은 가로.
 * 시안 기준 px에 `--u`를 곱해 사용.
 *   - 모바일: 시안(390px)의 박스 폭 350 기준 (`--u` = 컴포넌트 폭 / 350). 장식선 없음.
 *   - md 이상: 시안(1462×743 — 1440×721 박스 + 바깥 장식선 여백 11) 기준 (`--u` = 컴포넌트 폭 / 1462, 하한 0.4px).
 *     박스 바깥 우상단·좌하단에 ㄱ자 장식선(박스에서 11 떨어짐).
 */
const Review = () => (
  <div className="w-full [--u:calc(100cqw/350)] [container-type:inline-size] md:[--u:max(calc(100cqw/1462),0.4px)]">
    <div className="relative flex flex-col border border-primary-100 bg-[#070402] md:m-[calc(var(--u)*11)] md:flex-row">
      {/* 장식선 — 우상단 731×300, 좌하단 311×300 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[calc(var(--u)*11)] -top-[calc(var(--u)*11)] hidden h-[calc(var(--u)*300)] w-[calc(var(--u)*731)] border-r border-t border-primary-100 md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[calc(var(--u)*11)] -left-[calc(var(--u)*11)] hidden h-[calc(var(--u)*300)] w-[calc(var(--u)*311)] border-b border-l border-primary-100 md:block"
      />

      {/* 최신 리뷰 */}
      <div className="min-w-0 flex-1 px-[calc(var(--u)*24)] pb-[calc(var(--u)*30)] pt-[calc(var(--u)*39)] md:pb-[calc(var(--u)*38)] md:pl-[calc(var(--u)*50)] md:pr-0 md:pt-[calc(var(--u)*50)]">
        <h2 className="font-pretendard-light text-[calc(var(--u)*48)] leading-none text-primary-200 md:text-[calc(var(--u)*108)]">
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
