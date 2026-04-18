/** 정규식 특수문자 이스케이프 */
export const escapeRegExp = (s: string) =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** 붉은색으로 표시할 특수 대괄호 구문 */
export const SPECIAL_RED_TARGETS = ["[피아식별불가]", "[합 불가능]"];

/**
 * keyword name 배열을 받아 하이라이트용 정규식을 생성한다.
 * - 키워드 이름은 정규식 이스케이프 처리
 * - 이스케이프된 이름을 첫 번째 대안으로 두어 `[루주]` 같은 접미사가 포함된
 *   키워드(예: '찢긴 색채 [루주]')가 `\[.*?\]` 보다 먼저 매칭되도록 함
 */
export const buildHighlightRegex = (keywordNames: string[]): RegExp => {
  const escaped = keywordNames.map(escapeRegExp);
  const parts = [
    ...(escaped.length > 0 ? [escaped.join("|")] : []),
    "\\[.*?\\]",
    "정신력",
    "'[^']*'",
  ];
  return new RegExp(`(${parts.join("|")})`, "gi");
};
