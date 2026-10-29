import { SCALE_STYLE } from "@/components/main/banner/BannerSection";

/** 시안(1920×46) 크기 — 높이 절반만큼 배너 하단에 겹침 */
const HINT_WIDTH = 1920;
const HINT_HEIGHT = 46;

/** 아래 화살표(시안 17.32×15 역삼각형) — 캡 정가운데 */
const ARROW_WIDTH = 17.32;
const ARROW_HEIGHT = 15;
const ARROW_X = (HINT_WIDTH - ARROW_WIDTH) / 2;
const ARROW_Y = (HINT_HEIGHT - ARROW_HEIGHT) / 2;

/**
 * 배너 아래 둥근 상단 캡 + 가운데 아래 화살표 — 아래에 스크롤 영역(콘텐츠)이 있음을 알림. md 이상만(모바일 배너는 화면보다 짧아 콘텐츠가 바로 보임).
 * MainStickyScroll 콘텐츠의 첫 요소로 렌더 → 콘텐츠와 함께 스크롤되며 배너(hero)를 덮음.
 * 폭: 배너와 동일(BannerSection과 같은 margin-left 계산으로 레이아웃 컨테이너를 벗어남). 높이는 viewBox 비율.
 * 세로: 위 간격(부모 gap-3) 상쇄 + 높이 절반만큼 배너에 겹침. 아래 절반은 콘텐츠 배경(primary-500)과 같은 색이라 보이지 않음.
 *   다음 섹션(ReviewSection)까지 130px — margin-bottom = 130px − 콘텐츠 gap-3(12px).
 */
const BannerScrollHint = () => (
  <svg
    viewBox={`0 0 ${HINT_WIDTH} ${HINT_HEIGHT}`}
    aria-hidden="true"
    focusable="false"
    className="-mt-[calc(0.75rem+var(--banner-scale)*var(--banner-frame)*23/1920)] mb-[calc(130px-0.75rem)] ml-[calc(50%-var(--banner-scale)*var(--banner-frame)/2)] hidden h-auto w-[calc(var(--banner-scale)*var(--banner-frame))] max-w-none shrink-0 fill-primary-500 md:block"
    style={SCALE_STYLE}
  >
    <rect width={HINT_WIDTH} height={HINT_HEIGHT} rx={HINT_HEIGHT / 2} />
    <path
      d={`M${ARROW_X} ${ARROW_Y}h${ARROW_WIDTH}l-${ARROW_WIDTH / 2} ${ARROW_HEIGHT}Z`}
      className="fill-primary-200 opacity-30"
    />
  </svg>
);

export default BannerScrollHint;
