/** 페이지네이션 응답 — 백엔드 SliceResponse({ list, last }) 또는 구버전 배열 */
export type PaginatedResult<T> = T[] | { list?: T[]; last?: boolean };

export const toDictionaryList = <T>(page: PaginatedResult<T>): T[] =>
  Array.isArray(page) ? page : page.list ?? [];

/**
 * 다음 페이지 번호(0-based) — 없으면 undefined.
 * 서버가 필터링 후 덜 찬 중간 페이지를 줄 수 있으므로 last가 있으면 길이 대신 last를 믿는다.
 */
export const getNextDictionaryPage = <T>(
  lastPage: PaginatedResult<T>,
  loadedPageCount: number,
  pageSize: number
): number | undefined => {
  const isLast =
    !Array.isArray(lastPage) && typeof lastPage.last === "boolean"
      ? lastPage.last
      : toDictionaryList(lastPage).length < pageSize;
  return isLast ? undefined : loadedPageCount;
};
