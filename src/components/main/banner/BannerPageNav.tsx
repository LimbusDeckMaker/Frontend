interface BannerPageNavProps {
  /** 현재 페이지(0부터) */
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

/** 화살표 — hover 시 primary-100. 끝 페이지에서는 비활성(캐러셀 순환 없음) */
const ARROW_CLASS =
  "-m-[calc(var(--u)*8)] p-[calc(var(--u)*8)] text-primary-200/60 transition-colors duration-200 enabled:hover:text-primary-100 disabled:cursor-default disabled:text-primary-200/30";

/**
 * 배너 페이지 표시 `< 1 / 2 >` — 시안 112×32, Pretendard Regular 27.
 * 화살표와 숫자 사이 13.6, 숫자·슬래시 사이는 공백 1칸. 화살표 클릭 영역은 padding으로 넓히고 음수 margin으로 배치 유지.
 * 모바일은 시안 비율대로 축소(16).
 */
const BannerPageNav = ({ index, total, onPrev, onNext }: BannerPageNavProps) => (
  <div className="flex items-center gap-[calc(var(--u)*8)] font-pretendard-regular text-[calc(var(--u)*16)] leading-none md:gap-[calc(var(--u)*13.6)] md:text-[calc(var(--u)*27)]">
    <button
      type="button"
      aria-label="이전 배너"
      disabled={index <= 0}
      onClick={onPrev}
      className={ARROW_CLASS}
    >
      &lt;
    </button>
    <p aria-live="polite" className="whitespace-pre tabular-nums">
      <span className="text-primary-100">{index + 1}</span>
      <span className="text-primary-200/60">{` / ${total}`}</span>
    </p>
    <button
      type="button"
      aria-label="다음 배너"
      disabled={index >= total - 1}
      onClick={onNext}
      className={ARROW_CLASS}
    >
      &gt;
    </button>
  </div>
);

export default BannerPageNav;
