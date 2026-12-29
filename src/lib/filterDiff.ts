import {
  trackEvent,
  type AnalyticsEvents,
  type FilterName,
  type FilterSource,
} from "./analytics";
import { SEASON_MAX, SEASON_MIN } from "./dictionaryFilterRange";

type Options = Record<string, unknown>;
type AddedFilter = AnalyticsEvents["filter_apply"];

/** min·max 두 키를 이름 하나로 묶는다. 값이 없는 쪽은 fallback */
const RANGES: { name: FilterName; min: string; max: string; fallback?: [number, number] }[] = [
  { name: "season", min: "minSeason", max: "maxSeason", fallback: [SEASON_MIN, SEASON_MAX] },
  { name: "speed", min: "minSpeed", max: "maxSpeed" },
  { name: "weight", min: "minWeight", max: "maxWeight" },
];
const RANGE_KEYS = new Set(RANGES.flatMap(({ min, max }) => [min, max]));

const toRange = (options: Options, { min, max, fallback }: (typeof RANGES)[number]) =>
  `${options[min] ?? fallback?.[0]}-${options[max] ?? fallback?.[1]}`;

/** 이전 옵션에서 새 옵션으로 가며 "새로 켠" 값. 해제·초기화(기본값 복귀)는 제외 */
export const getAddedFilters = (
  prev: Options,
  next: Options,
  defaults: Options,
  source?: FilterSource
): AddedFilter[] => {
  const added: AddedFilter[] = [];

  for (const [key, value] of Object.entries(next)) {
    if (RANGE_KEYS.has(key)) continue;
    const filter_name = key as FilterName;
    if (Array.isArray(value)) {
      const before = Array.isArray(prev[key]) ? (prev[key] as unknown[]) : [];
      for (const item of value) {
        if (before.includes(item)) continue;
        added.push({
          filter_name,
          filter_value: String(item),
          ...(filter_name === "keyword" && source && { filter_source: source }),
        });
      }
    } else if (value !== prev[key] && value !== defaults[key]) {
      added.push({ filter_name, filter_value: value === true ? "on" : String(value) });
    }
  }

  for (const range of RANGES) {
    // 해당 범위가 없는 도감은 셋 다 같은 문자열이 되어 걸러진다
    const value = toRange(next, range);
    if (value !== toRange(prev, range) && value !== toRange(defaults, range)) {
      added.push({ filter_name: range.name, filter_value: value });
    }
  }

  return added;
};

export const trackAddedFilters = (
  prev: Options,
  next: Options,
  defaults: Options,
  source?: FilterSource
): void => {
  getAddedFilters(prev, next, defaults, source).forEach((params) =>
    trackEvent("filter_apply", params)
  );
};
