import React from "react";
import { cn } from "@/lib/utils";
import { AdUnit } from "@/components/main/ad/AdUnit";
import { LayoutBottomAd } from "@/components/main/ad/WideAd";
import { ADSENSE_SLOT, SIDE_AD_MIN_WIDTH } from "@/constants/siteConfig";

interface LayoutProps {
  children: React.ReactNode;
  isMobile?: boolean;
}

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
        // z-20: 콘텐츠(z-10) 위. 메인 페이지는 MainStickyScroll이 --main-content-top을 써서 배너(hero) 구간은 clip으로 가림(top-24 = 6rem)
        <aside
          key={positionClass}
          data-side-ad
          className={cn(
            "fixed top-24 z-20 w-[160px] [clip-path:inset(max(0px,calc(var(--main-content-top,0px)_-_6rem))_0_0_0)]",
            positionClass
          )}
        >
          <AdUnit
            slot={ADSENSE_SLOT.LAYOUT_SIDE}
            media={`(min-width: ${SIDE_AD_MIN_WIDTH}px)`}
            className="min-h-[600px]"
          />
        </aside>
      ))}
      {children}
      <LayoutBottomAd />
    </div>
  );
};

export default Layout;
