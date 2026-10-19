import type { CSSProperties } from "react";
import DonationBanner from "@/components/main/DonationBanner";
import Shape from "@/components/main/Shape";

/*
 * 크기 배율 — 1 = 원래 크기, 0.5 = 1/2. md 이상에만 적용(모바일은 화면 폭에 맞춤). 시안(1920px) 기준. 공지 시작 위치도 shape 배율을 따라감.
 * 후원 문구 줄은 항상 shape 가로선 높이에 맞춤. 후원 최소 크기(120px)에 걸리면 배율보다 커질 수 있음.
 */
/** shape 배율 */
const SHAPE_SCALE = 0.75;
/** 후원 배율 */
const DONATION_SCALE = 0.75;

/** CSS 변수로 Tailwind 클래스에 배율 전달 (CSSProperties는 커스텀 속성 타입이 없어 단언) */
const SCALE_STYLE = {
  "--shape-scale": SHAPE_SCALE,
  "--donation-scale": DONATION_SCALE,
} as CSSProperties;

/*
 * shape + 후원 — 시안(1920px) 좌표 기준. --u(shape) / --ud(후원) = 뷰포트 폭 / 1920 × 각 배율(--shape-scale / --donation-scale). 모바일은 묶음이 화면 폭에 가깝게 / 1800
 * 묶음 폭 = 가로선 끝까지 shape 1257 + 간격 27.5 (=1284.5, shape 배율) + 후원 460 (후원 배율).
 * 배치(시안 Group 671 기준, md 이상):
 *   - 가로: 묶음 오른쪽 끝을 리뷰 박스 오른쪽 테두리(콘텐츠 폭 − 장식선 여백 콘텐츠 폭×11/1462)보다 35 안쪽에 맞춤 → 원은 리뷰 왼쪽 아래로 나옴(콘텐츠 폭보다 넓어질 수 있음)
 *   - 세로: 위 리뷰 뒤로 186 겹침(+ 부모 gap-3 상쇄)
 *   모바일은 가운데 정렬.
 * 높이 755 = 공지 시작점(shape 하단과 60 겹침). -mb-3: 부모 gap-3 상쇄
 */
export default function ShapeDonationSection() {
  return (
    <div
      className="pointer-events-none relative left-1/2 -mb-3 h-[calc(var(--u)*755)] w-[calc(var(--u)*1284.5+var(--ud)*460)] -translate-x-1/2 [--u:calc(100vw/1800)] [--ud:calc(100vw/1800)] md:left-0 md:-mt-[calc(var(--u)*186+0.75rem)] md:ml-[calc(100%-100%*11/1462-var(--u)*35-var(--u)*1284.5-var(--ud)*460)] md:translate-x-0 md:[--u:calc(100vw/1920*var(--shape-scale))] md:[--ud:calc(100vw/1920*var(--donation-scale))]"
      style={SCALE_STYLE}
    >
      <Shape className="absolute left-0 top-0 h-auto w-[calc(var(--u)*1257)]" />
      {/* 후원 — 묶음 오른쪽 끝에 고정(최소 폭이 커져도 화면 밖으로 안 나감). 문구 줄 중앙(박스 높이의 13.2%)을 shape 가로선(y 406.5)에 맞춤. 모바일 가독성 위해 최소 120px — 이때 shape 가로선 끝과 겹치므로 페이지 배경색으로 가림 */}
      <DonationBanner className="pointer-events-auto absolute right-0 top-[calc(var(--u)*406.5)] w-[max(calc(var(--ud)*460),120px)] max-w-none -translate-y-[13.2%] bg-primary-500 md:bg-transparent" />
    </div>
  );
}
