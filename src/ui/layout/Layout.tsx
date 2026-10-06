import React from "react";
import { cn } from "@/lib/utils";
import { AdUnit } from "@/components/main/AdUnit";
import { ADSENSE_SLOT } from "@/constants/siteConfig";

interface LayoutProps {
  children: React.ReactNode;
  isMobile?: boolean;
}

/** 160px 사이드 광고가 콘텐츠(max-w-7xl=1280px) 바깥 여백에 들어가는 최소 화면 너비 */
const SIDE_AD_MIN_WIDTH = 1700;
const SIDE_AD_POSITION_CLASSES = ["right-1/2 mr-[656px]", "left-1/2 ml-[656px]"];

const Layout = ({ children, isMobile = false }: LayoutProps) => {
  return (
    <div
      className={cn(
        "w-full max-w-7xl py-4 mx-auto font-pretendard-regular",
        isMobile ? "px-3" : "px-3 md:px-16"
      )}
    >
      {SIDE_AD_POSITION_CLASSES.map((positionClass) => (
        <aside key={positionClass} className={cn("fixed top-24 w-[160px]", positionClass)}>
          <AdUnit
            slot={ADSENSE_SLOT.LAYOUT_SIDE}
            media={`(min-width: ${SIDE_AD_MIN_WIDTH}px)`}
            className="min-h-[600px]"
          />
        </aside>
      ))}
      {children}
      <aside className="mt-6">
        <AdUnit
          slot={ADSENSE_SLOT.LAYOUT_WIDTH}
          media={`(max-width: ${SIDE_AD_MIN_WIDTH - 1}px)`}
        />
      </aside>
    </div>
  );
};

export default Layout;
