import Review from "@/components/main/review/Review";

/**
 * 리뷰 — 콘텐츠 폭 전체(장식선 포함 시안 1462 기준).
 * 아래 shape가 이 섹션 뒤로 겹치므로(ShapeDonationSection) 위에 오도록 z-10.
 */
export default function ReviewSection() {
  return (
    <div className="relative z-10 w-full">
      <Review />
    </div>
  );
}
