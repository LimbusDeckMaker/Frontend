"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { QUERY_GC_TIME, QUERY_STALE_TIME } from "@/constants/cacheTime";
import {
  getNextDictionaryPage,
  toDictionaryList,
  type PaginatedResult,
} from "@/lib/dictionaryPage";

interface UseDictionaryInfiniteListParams<T, O> {
  /** queryKey 구분용 도메인 (identity | ego | passive) */
  domain: string;
  options: O;
  pageSize: number;
  fetchPage: (
    options: O & { size: number; page: number }
  ) => Promise<PaginatedResult<T>>;
}

/**
 * 도감 무한 스크롤 — 필터 옵션별로 캐시를 분리해 늦게 도착한 응답이 현재 목록을 덮지 않는다.
 * sentinelRef를 목록 끝 요소에 연결하면 화면 근처에 있는 동안 다음 페이지를 계속 불러온다.
 */
export const useDictionaryInfiniteList = <T, O>({
  domain,
  options,
  pageSize,
  fetchPage,
}: UseDictionaryInfiniteListParams<T, O>) => {
  const query = useInfiniteQuery({
    queryKey: ["dictionary", domain, options],
    queryFn: ({ pageParam }) =>
      fetchPage({ ...options, size: pageSize, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      getNextDictionaryPage(lastPage, pages.length, pageSize),
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });
  const { data, hasNextPage, isFetchingNextPage, isError, fetchNextPage } = query;

  const items = useMemo(
    () => data?.pages.flatMap((page) => toDictionaryList(page)) ?? [],
    [data]
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // 페이지가 끝날 때마다 옵저버를 다시 붙인다 — 새로 observe하면 교차 중일 때 콜백이 즉시 오므로
  // 불러온 뒤에도 sentinel이 화면 안이면 다음 페이지를 이어서 요청한다
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage || isError) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage, items.length]);

  return {
    items,
    /** 첫 페이지 대기 또는 다음 페이지 로딩 중 — 스켈레톤 표시용 */
    isLoadingMore: query.isPending || isFetchingNextPage,
    isError,
    error: query.error,
    isSuccess: query.isSuccess,
    hasNextPage,
    sentinelRef,
  };
};
