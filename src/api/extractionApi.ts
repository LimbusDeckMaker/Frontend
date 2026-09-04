import { fetchClient } from "./fetchClient";

export type ExtractionType = "normal";

export interface DrawResultItem {
  type: "identity" | "ego";
  id: number;
  image: string;
  grade: string;
  name: string;
  sinnerName: string;
  isWalpurgis?: boolean;
  profileImage?: string;
}

/** 추출 실행 — type(추출 종류) + count(횟수) */
export const drawExtraction = (
  type: ExtractionType,
  count: number
): Promise<DrawResultItem[]> =>
  fetchClient.get(`/draw/${type}/${count}`, { cache: "no-store" });
