import type { CSSProperties } from "react";
import Notice from "@/components/main/Notice";

/** 공지 크기 배율 — 1 = 원래 크기, 0.5 = 1/2. md 이상에만 적용(모바일은 전체 폭). 콘텐츠 폭 기준. 공지 최소 크기(0.4px)에 걸리면 배율보다 커질 수 있음 */
const NOTICE_SCALE = 0.85;

/** CSS 변수로 Tailwind 클래스에 배율 전달 (CSSProperties는 커스텀 속성 타입이 없어 단언) */
const SCALE_STYLE = { "--notice-scale": NOTICE_SCALE } as CSSProperties;

/** 공지사항 — md 이상에서 콘텐츠 폭 × NOTICE_SCALE */
export default function NoticeSection() {
  return (
    <div
      className="mx-auto mb-8 flex w-full flex-col gap-3 sm:flex-row md:w-[calc(var(--notice-scale)*100%)]"
      style={SCALE_STYLE}
    >
      <Notice />
    </div>
  );
}
