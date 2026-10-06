/** 도감 목록의 (필터 옵션, 페이지) 조합을 식별하는 키 — 중복 fetch 방지·로딩 완료 판별에 공용 */
export const buildPageFetchKey = (options: unknown, page: number): string =>
  JSON.stringify(options) + "|" + page;
