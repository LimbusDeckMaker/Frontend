"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackEvent, type SectionName } from "@/lib/analytics";
import { createDwellTrigger, isSectionExposed } from "@/lib/sectionView";
import { useNoticePopupStore } from "@/zustand/useNoticePopupStore";

const DWELL_MS = 1000;
/** 긴 영역은 교차 비율이 작으므로 촘촘하게 관찰 */
const THRESHOLDS = Array.from({ length: 101 }, (_, index) => index / 100);

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

/**
 * 반환한 ref를 붙인 영역이 노출되면 section_view를 마운트당 1회 보낸다.
 * @param isReady 보여줄 내용이 화면에 있는지(로딩·빈 목록·오류면 false)
 */
export const useSectionView = <T extends HTMLElement>(sectionName: SectionName, isReady = true) => {
  const ref = useRef<T>(null);
  const [isExposed, setIsExposed] = useState(false);
  const isPopupOpen = useNoticePopupStore((state) => state.isOpen);
  const isPageVisible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => false
  );
  const [trigger] = useState(() =>
    createDwellTrigger(() => trackEvent("section_view", { section_name: sectionName }), DWELL_MS)
  );

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) =>
        setIsExposed(
          entry.isIntersecting &&
            isSectionExposed(
              entry.intersectionRect.height,
              entry.boundingClientRect.height,
              window.innerHeight
            )
        ),
      { threshold: THRESHOLDS }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    trigger.setActive(isReady && isExposed && isPageVisible && !isPopupOpen);
    return () => trigger.setActive(false);
  }, [trigger, isReady, isExposed, isPageVisible, isPopupOpen]);

  return ref;
};
