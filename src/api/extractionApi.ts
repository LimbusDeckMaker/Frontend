import { fetchClient } from "./fetchClient";

export type ExtractionType = "normal";

/** 추출 실행 — type(추출 종류) + count(횟수) */
export const drawExtraction = (
  type: ExtractionType,
  count: number
): Promise<unknown> =>
  fetchClient.get(`/draw/${type}/${count}`, { cache: "no-store" });
