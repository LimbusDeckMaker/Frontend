import Notice from "@/components/main/notice/Notice";

/**
 * 공지사항 — 리뷰 박스와 같은 폭·위치.
 * md 이상: 리뷰는 콘텐츠 폭 = 장식선 포함 시안 1462, 박스는 양옆 장식선 여백 11씩 뺀 1440 → 좌우 margin = 콘텐츠 폭 × 11/1462 (폭은 flex stretch로 채움)
 * 모바일: 리뷰에 장식선이 없어 콘텐츠 폭 그대로
 */
export default function NoticeSection() {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row md:mx-[calc(100%*11/1462)]">
      <Notice />
    </div>
  );
}
