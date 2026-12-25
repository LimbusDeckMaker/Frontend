import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface BannerLinkButtonProps {
  href: string;
  children: ReactNode;
}

/**
 * 배너 '도감 바로가기' 버튼. 바깥 프레임 + 안쪽 박스 이중 구조.
 * 크기는 시안 px에 `--u`를 곱해 사용 — `--u`는 BannerSection에서 정의.
 *
 * | 상태    | 바깥 프레임         | 안쪽 박스            | 글자      |
 * |---------|---------------------|----------------------|-----------|
 * | default | primary-200 / 30%   | #070402              | primary-100 |
 * | hover   | primary-100 / 30%   | #070402              | primary-100 |
 * | active  | primary-100 / 30%   | primary-200 / 50%    | #070402   |
 */
const BannerLinkButton = ({ href, children }: BannerLinkButtonProps) => (
  <Link
    href={href}
    onClick={() => trackEvent("main_banner_click", { banner_link: href })}
    className="group block h-[calc(var(--u)*37)] w-[calc(var(--u)*158)] border border-primary-100/70 bg-primary-200/30 p-[calc(var(--u)*3)] transition-colors duration-200 hover:bg-primary-100/30 md:h-[calc(var(--u)*76)] md:w-[calc(var(--u)*309)] md:p-[calc(var(--u)*4)]"
  >
    <span className="flex h-full w-full items-center justify-center whitespace-nowrap border border-primary-100 bg-[#070402] text-[calc(var(--u)*16)] text-primary-100 transition-colors duration-200 group-active:bg-primary-200/50 group-active:text-[#070402] md:text-[calc(var(--u)*34)]">
      {children}
    </span>
  </Link>
);

export default BannerLinkButton;
