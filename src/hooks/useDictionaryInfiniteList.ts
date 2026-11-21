import { useState, useEffect, useRef, useCallback } from "react";
import { ApiError } from "@/api/fetchClient";
import type { PaginatedResult } from "@/api/dictionaryPaginatedApi";
import { buildPageFetchKey } from "@/lib/pageFetchKey";

type PageParams<TOptions> = TOptions & { size: number; page: number };

/**
 * 도감 목록 공용 무한 스크롤 — 필터 옵션이 바뀌면 0페이지부터 다시 불러오고,
 * 관찰 지점(observerRef)이 화면에 들어오면 다음 페이지를 불러온다.
 * fetchPage는 모듈 레벨 함수(getXxxPaginated)를 넘긴다 — 렌더마다 새 함수면 매번 재요청된다.
 */
export default function useDictionaryInfiniteList<TOptions extends object, TItem>(
  options: TOptions,
  fetchPage: (params: PageParams<TOptions>) => Promise<PaginatedResult<TItem>>,
  pageSize: number
) {
  const [data, setData] = useState<TItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  /** 마지막으로 응답(성공·실패)이 끝난 (옵션, 페이지) 키 — 현재 키와 다르면 첫 fetch 시작 전·옵션 변경 직후 */
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);

  // 응답 대기 중(첫 렌더·옵션 변경 직후 포함)에는 "결과 없음" 대신 스켈레톤 표시
  const isPending = isLoading || settledKey !== buildPageFetchKey(options, page);

  // 옵션 변경 시 전체 초기화 — render-time 상태 조정 (effect 대신)
  const [prevOptions, setPrevOptions] = useState(options);
  if (prevOptions !== options) {
    setPrevOptions(options);
    setPage(0);
    setData([]);
    setIsLastPage(false);
    setError(null);
  }

  // Ref로 최신 상태를 추적하여 Observer 콜백이 항상 최신 값을 참조
  const isLoadingRef = useRef(false);
  const isLastPageRef = useRef(false);
  const errorRef = useRef<ApiError | null>(null);

  useEffect(() => {
    isLoadingRef.current = isLoading;
    isLastPageRef.current = isLastPage;
    errorRef.current = error;
  }, [isLoading, isLastPage, error]);

  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    if (
      entries[0].isIntersecting &&
      !isLoadingRef.current &&
      !isLastPageRef.current &&
      errorRef.current === null
    ) {
      setPage((prev) => prev + 1);
    }
  }, []);

  // Observer 등록 — 응답이 끝날 때마다(settledKey) 재등록한다.
  // observe()는 등록 직후 현재 교차 상태를 한 번 통지하므로, 로드 후에도 관찰 지점이
  // 화면 안에 남아있는 경우(첫 페이지가 뷰포트를 못 채우는 넓은 화면)에도 다음 페이지를 이어서 불러온다.
  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: "200px",
      threshold: 0,
    });
    const currentElem = observerRef.current;
    if (currentElem) observer.observe(currentElem);
    return () => observer.disconnect();
  }, [handleObserver, settledKey]);

  const lastFetchKeyRef = useRef<string>("");
  useEffect(() => {
    const fetchKey = buildPageFetchKey(options, page);
    if (lastFetchKeyRef.current === fetchKey) return; // 동일한 (options, page)이면 중복 fetch 금지
    lastFetchKeyRef.current = fetchKey;

    const load = async () => {
      setIsLoading(true);
      try {
        const result = await fetchPage({ ...options, size: pageSize, page });
        const list = Array.isArray(result) ? result : (result.list ?? []);

        setIsLastPage(list.length < pageSize);
        setData((prev) => (page === 0 ? list : [...prev, ...list]));
        setError(null);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err
            : new ApiError(
                err instanceof Error ? err.message : "An error occurred",
                500
              )
        );
      } finally {
        setIsLoading(false);
        setSettledKey(fetchKey);
      }
    };

    load();
  }, [options, page, fetchPage, pageSize]);

  return { data, isPending, error, observerRef };
}
