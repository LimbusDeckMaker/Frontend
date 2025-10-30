// /utils/splitIdentityName.ts
export interface SplitOptions {
  /** 줄바꿈을 강제할 최소 누적 글자 수 (기본 4자) */
  minBreakAt?: number;
  /** 줄당 최대 글자 수 (기본 5자) */
  maxPerLine?: number;
}

/**
 * 규칙:
 * 1) 현재 줄이 minBreakAt(기본 4)자 이상이면 다음 단어는 무조건 새 줄
 * 2) 줄당 maxPerLine(기본 5)자 제한. 초과하면 줄바꿈
 * 3) 글자 수 계산은 유니코드 안전하게 Array.from 사용
 */
export function splitIdentityName(
  name: string,
  opts: SplitOptions = {}
): string[] {
  const minBreakAt = opts.minBreakAt ?? 4;
  const maxPerLine = opts.maxPerLine ?? 5;

  const words = name.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let curWords: string[] = [];
  let curLen = 0;

  for (const w of words) {
    const widthLen = Array.from(w).length;

    if (curLen === 0) {
      curWords = [w];
      curLen = widthLen;
      continue;
    }

    if (curLen >= minBreakAt) {
      lines.push(curWords.join(" "));
      curWords = [w];
      curLen = widthLen;
      continue;
    }

    if (curLen + widthLen > maxPerLine) {
      lines.push(curWords.join(" "));
      curWords = [w];
      curLen = widthLen;
      continue;
    }

    curWords.push(w);
    curLen += widthLen;
  }

  if (curWords.length) {lines.push(curWords.join(" "));}
  return lines;
}
