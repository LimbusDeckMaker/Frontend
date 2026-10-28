import type { CSSProperties } from "react";
import DonationBanner from "@/components/main/donation/DonationBanner";
import Shape from "@/components/main/donation/Shape";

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
 * shape + 후원.
 * 모바일: shape를 콘텐츠 폭(시안 390px의 350)에 맞추고(높이 = 폭 × 815/1257), 후원(문구 + 버튼)은 오른쪽 정렬.
 *   후원 문구 줄 중앙(문구 16 / 2)을 shape 가로선(y 406.5)에 맞춤 — 가로선이 문구에 이어지고 문구 배경이 선을 가림. cqw 기준은 이 섹션.
 * md 이상 — 시안(1920px) 좌표 기준. --u(shape) / --ud(후원) = 뷰포트 폭 / 1920 × 각 배율(--shape-scale / --donation-scale).
 * 묶음 폭 = 가로선 끝까지 shape 1257 + 간격 27.5 (=1284.5, shape 배율) + 후원 460 (후원 배율).
 * 배치(시안 Group 671 기준):
 *   - 가로: 묶음 오른쪽 끝을 리뷰 박스 오른쪽 테두리(콘텐츠 폭 − 장식선 여백 콘텐츠 폭×11/1462)보다 35 안쪽에 맞춤 → 원은 리뷰 왼쪽 아래로 나옴(콘텐츠 폭보다 넓어질 수 있음)
 *   - 세로: 위 리뷰 뒤로 186 겹침(+ 부모 gap-3 상쇄)
 * 높이 755 = 공지 시작점(shape 하단과 60 겹침). -mb-3: 부모 gap-3 상쇄
 */
export default function ShapeDonationSection() {
  return (
    <div
      className="pointer-events-none relative aspect-[1257/815] [container-type:inline-size] md:-mb-3 md:-mt-[calc(var(--u)*186+0.75rem)] md:ml-[calc(100%-100%*11/1462-var(--u)*35-var(--u)*1284.5-var(--ud)*460)] md:aspect-auto md:h-[calc(var(--u)*755)] md:w-[calc(var(--u)*1284.5+var(--ud)*460)] md:[container-type:normal] md:[--u:calc(100vw/1920*var(--shape-scale))] md:[--ud:calc(100vw/1920*var(--donation-scale))]"
      style={SCALE_STYLE}
    >
      <Shape className="absolute left-0 top-0 h-auto w-full md:w-[calc(var(--u)*1257)]" />
      {/* 후원 — md 이상: 묶음 오른쪽 끝에 고정(최소 폭이 커져도 화면 밖으로 안 나감). 문구 줄 중앙(박스 높이의 13.2%)을 shape 가로선(y 406.5)에 맞춤 */}
      <DonationBanner className="pointer-events-auto absolute inset-x-0 top-[calc(100cqw*406.5/1257-100cqw*8/350)] md:left-auto md:right-0 md:top-[calc(var(--u)*406.5)] md:w-[max(calc(var(--ud)*460),120px)] md:-translate-y-[13.2%]" />
    </div>
  );
}
