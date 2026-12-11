export const SEASON_MIN = 1;
export const SEASON_MAX = 8;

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

/** 시즌 범위 필터 — 백엔드 minSeason·maxSeason(포함 범위, 한쪽만 있어도 됨) */
export interface SeasonBounds {
  minSeason?: number;
  maxSeason?: number;
}

/** 스토어의 minSeason·maxSeason → [min, max]. 없는 쪽은 경계값 */
export const getSeasonRange = ({
  minSeason,
  maxSeason,
}: SeasonBounds): [number, number] => [
  minSeason ?? SEASON_MIN,
  maxSeason ?? SEASON_MAX,
];

/** [min, max] → API용 시즌 범위. 경계값(1 / 8)인 쪽은 필터 없음(undefined) */
export const buildSeasonBounds = (min: number, max: number): SeasonBounds => ({
  minSeason: min === SEASON_MIN ? undefined : min,
  maxSeason: max === SEASON_MAX ? undefined : max,
});

export const toggleValue = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
