"use client";

import { usePathname } from "next/navigation";
import { AdUnit } from "@/components/main/ad/AdUnit";
import { ADSENSE_SLOT, SIDE_AD_MIN_WIDTH } from "@/constants/siteConfig";

/** 상세 페이지(/identity/[id], /ego/[id])는 본문 상단에 직접 배치하므로 레이아웃 하단 광고 제외 */
const DETAIL_PATH_PATTERN = /^\/(identity|ego)\/[^/]+$/;

/** 사이드 광고가 숨겨지는 1700px 미만에서만 노출되는 가로형 광고 */
export const WideAd = ({ className }: { className?: string }) => (
  <AdUnit
    slot={ADSENSE_SLOT.LAYOUT_WIDTH}
    media={`(max-width: ${SIDE_AD_MIN_WIDTH - 1}px)`}
    className={className}
  />
);

export const LayoutBottomAd = () => {
  const pathname = usePathname();
  if (DETAIL_PATH_PATTERN.test(pathname)) return null;
  return (
    <aside className="mt-6">
      <WideAd />
    </aside>
  );
};
