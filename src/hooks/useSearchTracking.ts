"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/api/fetchClient";
import { trackEvent, type HasResult } from "@/lib/analytics";
import { createSearchTracker, getSearchResult } from "@/lib/searchTracking";

interface UseSearchTrackingParams {
  resultCount: number;
  loadedCount: number;
  isSuccess: boolean;
  hasNextPage: boolean;
  error: Error | null;
  /** 404가 '결과 없음'을 뜻하는 API(패시브) */
  isNotFoundEmpty?: boolean;
}

const sendSearch = (term: string, result: HasResult, pageUrl?: string) =>
  trackEvent("search", {
    search_term: term,
    has_result: result,
    // 다른 화면으로 옮긴 뒤 보내면 페이지 경로가 그 화면으로 기록되므로 검색한 주소를 지정
    ...(pageUrl && pageUrl !== window.location.href && { page_location: pageUrl }),
  });

/** 도감 검색창의 search 이벤트. 반환한 핸들러를 검색 입력에 연결한다 */
export const useSearchTracking = ({
  resultCount,
  loadedCount,
  isSuccess,
  hasNextPage,
  error,
  isNotFoundEmpty = false,
}: UseSearchTrackingParams) => {
  const [tracker] = useState(() => createSearchTracker(sendSearch, () => window.location.href));
  const result = getSearchResult({
    resultCount,
    loadedCount,
    isSuccess,
    hasNextPage,
    errorStatus: error instanceof ApiError ? error.status : undefined,
    isNotFoundEmpty,
  });

  useEffect(() => tracker.setResult(result), [tracker, result]);

  useEffect(() => {
    const handleLeave = () => tracker.leave();
    window.addEventListener("pagehide", handleLeave);
    return () => {
      window.removeEventListener("pagehide", handleLeave);
      handleLeave();
    };
  }, [tracker]);

  return {
    onInput: tracker.input,
    onCompositionStart: tracker.compositionStart,
    onCompositionEnd: tracker.compositionEnd,
    onSelect: tracker.select,
  };
};
