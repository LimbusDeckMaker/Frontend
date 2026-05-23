/** 정규식 특수문자 이스케이프 */
export const escapeRegExp = (s: string) =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * 키워드 비교용 정규화.
 * - 공백 제거 (예: "나생 [羅生]" ↔ "나생[羅生]")
 * - 소문자화
 * identityData와 keyword.json 사이의 공백 표기 불일치를 흡수한다.
 */
export const normalizeKeyword = (s: string) =>
  s.replace(/\s+/g, "").toLowerCase();

/**
 * keyword.json content의 `_..._` 구간을 이탤릭 구간으로 분리.
 * 줄바꿈을 가로지르는 구간도 허용한다.
 */
export const splitItalicSegments = (
  text: string
): Array<{ italic: boolean; text: string }> => {
  const segments: Array<{ italic: boolean; text: string }> = [];
  const regex = /_([\s\S]+?)_/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      segments.push({ italic: false, text: text.slice(lastIndex, m.index) });
    }
    segments.push({ italic: true, text: m[1] });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ italic: false, text: text.slice(lastIndex) });
  }
  if (segments.length === 0) {
    segments.push({ italic: false, text });
  }
  return segments;
};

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
