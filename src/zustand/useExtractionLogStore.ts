import { create } from "zustand";
import type { DrawResultItem } from "@/api/extractionApi";

/** LOG 패널 상단 카운터 분모 — drawCount는 이 값을 넘어갈 수 있음 */
export const DRAW_COUNT_CEILING = 200;

/** 로그 항목 — 뽑은 시각(drawnAt)은 API에 없어 로그 적재 시점에 클라이언트에서 스탬프 */
export interface LogEntry extends DrawResultItem {
  drawnAt: number;
}

interface ExtractionLogState {
  /** ego 또는 identity grade 3 결과만 누적된 로그 목록 (최신순) */
  logItems: LogEntry[];
  /** 누적 추출 횟수 (LOG 패널 상단 카운터) */
  drawCount: number;
  /** 이번 추출로 200의 배수 지점을 넘겼는지 여부 — ceiling 사운드 트리거용 */
  crossedCeiling: boolean;
  /** 추출 결과 반영 — 로그 대상만 필터링해 누적, 카운터는 전체 결과 수만큼 증가 */
  addDrawResults: (results: DrawResultItem[]) => void;
  /** 로그·카운터 초기화 — HOME 이동 시 호출 */
  resetLog: () => void;
}

const isLogTarget = (item: DrawResultItem) =>
  item.type === "ego" || item.grade === "3";

/** 추출 로그(뽑기 기록) 전역 상태 */
export const useExtractionLogStore = create<ExtractionLogState>((set) => ({
  logItems: [],
  drawCount: 0,
  crossedCeiling: false,
  addDrawResults: (results) =>
    set((state) => {
      const drawCount = state.drawCount + results.length;
      const drawnAt = Date.now();
      return {
        logItems: [
          ...results.filter(isLogTarget).map((item) => ({ ...item, drawnAt })),
          ...state.logItems,
        ],
        drawCount,
        crossedCeiling:
          Math.floor(drawCount / DRAW_COUNT_CEILING) >
          Math.floor(state.drawCount / DRAW_COUNT_CEILING),
      };
    }),
  resetLog: () => set({ logItems: [], drawCount: 0, crossedCeiling: false }),
}));
