export const SEASON_MIN = 1;
export const SEASON_MAX = 8;
export const SPEED_MIN = 1;
export const SPEED_MAX = 9;
export const WEIGHT_MIN = 1;
export const WEIGHT_MAX = 9;

interface RangeBounds {
  lo: number;
  hi: number;
}

const clamp = (value: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, value));

/** 입력 문자열 2개 → [min, max]. 숫자가 아니면 경계값, 범위 밖이면 clamp, min > max면 교환 */
export const normalizeRange = (
  rawMin: string,
  rawMax: string,
  { lo, hi }: RangeBounds
): [number, number] => {
  const parsedMin = Number.parseInt(rawMin, 10);
  const parsedMax = Number.parseInt(rawMax, 10);
  const min = clamp(Number.isNaN(parsedMin) ? lo : parsedMin, lo, hi);
  const max = clamp(Number.isNaN(parsedMax) ? hi : parsedMax, lo, hi);
  return min <= max ? [min, max] : [max, min];
};

/** 스토어의 season 배열 → [min, max]. 빈 배열은 전체 범위 */
export const getSeasonRange = (season: string[]): [number, number] => {
  const nums = season.map(Number).filter((n) => !Number.isNaN(n));
  return nums.length
    ? [Math.min(...nums), Math.max(...nums)]
    : [SEASON_MIN, SEASON_MAX];
};

/** [min, max] → API용 season 배열. 전체 범위는 필터 없음(빈 배열) */
export const buildSeasonValues = (min: number, max: number): string[] =>
  min === SEASON_MIN && max === SEASON_MAX
    ? []
    : Array.from({ length: max - min + 1 }, (_, i) => String(min + i));

export const toggleValue = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
