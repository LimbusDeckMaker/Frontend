import { FaThumbsUp } from "react-icons/fa";

interface RecentReview {
  id: number;
  /** "2026.00.00." 표기 그대로 */
  date: string;
  /** 리뷰 대상(인격·E.G.O) 이름 */
  targetName: string;
}

interface PopularReview {
  id: number;
  likeCount: number;
  content: string;
}

// TODO: API 연동 전 임시 데이터 (시안 문구)
const RECENT_REVIEWS: RecentReview[] = Array.from({ length: 7 }, (_, i) => ({
  id: i,
  date: "2026.00.00.",
  targetName: "로보토미 E.G.O::사랑과 증오의 이름으로",
}));

const POPULAR_REVIEWS: PopularReview[] = [
  { id: 0, likeCount: 28, content: "이 책을 어른에게 바친데 대해 어린이들에게 용서를 빈다…" },
  { id: 1, likeCount: 3, content: "내 팔은… 변해있었어." },
  { id: 2, likeCount: 999, content: "수많은 것들이 옥죄어 온다…" },
  { id: 3, likeCount: 130, content: "여행엔 목적이 있었지…" },
  { id: 4, likeCount: 84, content: "모.불.아.위. (모든 것을 불살라서라도, 아름다움을 위해.)" },
  { id: 5, likeCount: 28, content: "모든 결과들은 파우스트가 알아요." },
];

/** 시안 말풍선 배경 — 양 끝 밝은 금색(20%) → 가운데 갈색(30%) */
const PILL_GRADIENT =
  "bg-[linear-gradient(to_right,rgb(255_215_172/0.2),rgb(102_68_34/0.3)_25%,rgb(102_68_34/0.3)_75%,rgb(255_215_172/0.2))]";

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
        <ul className="mt-[calc(var(--u)*21)]">
          {RECENT_REVIEWS.map((review) => (
            <li
              key={review.id}
              className="flex h-[calc(var(--u)*72)] items-center font-pretendard-regular text-[calc(var(--u)*26)]"
            >
              <span className="w-[calc(var(--u)*193)] shrink-0 text-primary-100">
                {review.date}
              </span>
              <span className="min-w-0 truncate text-primary-200">{review.targetName}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 추천 많은 리뷰 — 왼쪽 위 67, 오른쪽 33.5(높이 절반), 왼쪽 아래 직각인 말풍선.
          오른쪽을 rounded-full(9999px)로 주면 반지름 합이 폭을 넘어 브라우저가 전체를 축소하므로 정확한 값 사용 */}
      <ul className="flex w-[calc(var(--u)*665)] shrink-0 flex-col gap-[calc(var(--u)*40)] pr-[calc(var(--u)*35)] pt-[calc(var(--u)*57)] box-content">
        {POPULAR_REVIEWS.map((review) => (
          <li
            key={review.id}
            className={`flex h-[calc(var(--u)*67)] items-center rounded-r-[calc(var(--u)*33.5)] rounded-tl-[calc(var(--u)*67)] border border-primary-100 pl-[calc(var(--u)*55)] pr-[calc(var(--u)*40)] font-pretendard-regular text-[calc(var(--u)*20)] ${PILL_GRADIENT}`}
          >
            <FaThumbsUp
              aria-label="추천"
              className="h-[calc(var(--u)*16)] w-[calc(var(--u)*16)] shrink-0 text-primary-200"
            />
            <span className="ml-[calc(var(--u)*9)] w-[calc(var(--u)*51)] shrink-0 text-primary-200">
              {review.likeCount}
            </span>
            <span className="min-w-0 truncate text-primary-100">{review.content}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default Review;
