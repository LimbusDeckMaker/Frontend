"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ADSENSE_CLIENT_ID } from "@/constants/siteConfig";

interface AdUnitProps {
  slot: string;
  className?: string;
  /** CSS media query. 일치할 때만 마운트 (숨김 컨테이너에 push하면 availableWidth=0 에러) */
  media?: string;
  /** auto: 디스플레이(반응형) / autorelaxed: 멀티플렉스 */
  format?: "auto" | "autorelaxed";
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const IS_PRODUCTION = process.env.NODE_ENV === "production";

const useMediaMatch = (media?: string) => {
  const [isMatched, setIsMatched] = useState(false);

  useEffect(() => {
    if (!media) return;
    const mediaQueryList = window.matchMedia(media);
    const handleChange = () => setIsMatched(mediaQueryList.matches);
    handleChange();
    mediaQueryList.addEventListener("change", handleChange);
    return () => mediaQueryList.removeEventListener("change", handleChange);
  }, [media]);

  return media ? isMatched : true;
};

const AdSlot = ({ slot, className, format = "auto" }: Pick<AdUnitProps, "slot" | "className" | "format">) => {
  useEffect(() => {
    if (!IS_PRODUCTION) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 광고 차단기 등으로 push 실패 시 무시
    }
  }, []);

  /** 개발 환경에서는 광고 대신 위치 확인용 placeholder 표시 */
  if (!IS_PRODUCTION) {
    return (
      <div
        className={cn(
          "flex min-h-[100px] items-center justify-center border-2 border-dashed border-white/40 bg-white/10 text-xs text-white/70",
          className
        )}
      >
        AD · {format} · {slot}
      </div>
    );
  }

  return (
    <ins
      className={cn("adsbygoogle", className)}
      style={{ display: "block" }}
      data-ad-client={ADSENSE_CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      {...(format === "auto" && { "data-full-width-responsive": "true" })}
    />
  );
};

export const AdUnit = ({ slot, className, media, format }: AdUnitProps) => {
  const isVisible = useMediaMatch(media);
  return isVisible ? <AdSlot slot={slot} className={className} format={format} /> : null;
};
