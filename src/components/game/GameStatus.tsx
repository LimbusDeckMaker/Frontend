import React from "react";

type Props = {
  hp: number;
  hpMax: number;
  mind: number;
  mindMax: number;
};

function clamp(v: number, min = 0, max = 100) {
  return Math.min(Math.max(v, min), max);
}

export default function GameStatus({ hp, hpMax, mind, mindMax }: Props) {
  const hpPct = clamp((hp / Math.max(hpMax, 1)) * 100);

  const safeMaxMind = Math.max(mindMax, 1);
  const HALF = 150;
  const CENTER_GAP = 3;

  const mindRightW =
    mind > 0
      ? Math.min(
          Math.round((Math.min(mind, safeMaxMind) / safeMaxMind) * HALF),
          HALF
        )
      : 0;
  const mindLeftW =
    mind < 0
      ? Math.min(
          Math.round(
            (Math.min(Math.abs(mind), safeMaxMind) / safeMaxMind) * HALF
          ),
          HALF
        )
      : 0;

  const mindRightWGap = Math.max(mindRightW - CENTER_GAP, 0);
  const mindLeftWGap = Math.max(mindLeftW - CENTER_GAP, 0);
  const displayMind = mind > 0 ? `+${mind}` : mind < 0 ? `${mind}` : "0";

  return (
    <div className="w-full h-full rounded-md py-2 px-3 bg-primary-200">
      <div className="flex h-full flex-col gap-2">
        {/* 체력 바 */}
        <div className="flex flex-1 items-center gap-3">
          <span className="w-14 text-[19px] text-center text-primary-400 font-sansBold">
            체력
          </span>
          <div className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary-450 p-2 h-full">
            <span className=" w-10 ml-1 rounded-md text-[19px] font-sans text-primary-100 grid place-items-start">
              {hp}
            </span>
            <div className=" w-[300px] h-full rounded-md bg-primary-450 relative overflow-hidden">
              <div
                className="h-full bg-red-700 rounded-md transition-[width] duration-300 ease-out"
                style={{ width: `${hpPct}%` }}
                aria-label="체력 진행도"
              />
              <div className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-black/10" />
            </div>
          </div>
        </div>

        {/* 정신력 바 */}
        <div className="flex flex-1 items-center gap-3">
          <span className="w-14 text-[19px] text-center text-primary-400 font-sansBold">
            정신력
          </span>
          {/* 부모 컨테이너: p-2 (0.5rem) 적용됨 */}
          <div className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary-450 p-2 h-full">
            <span
              className={` w-10 ml-1 rounded-md text-[19px] font-sans grid place-items-start text-primary-100`}
            >
              {displayMind}
            </span>

            {/* 바 전체 래퍼: overflow-hidden 제거 (선이 튀어나와야 하므로) */}
            <div className="w-[300px] h-full relative flex">
              {/* 1. 실제 게이지와 테두리 (Masking 영역) */}
              <div className="absolute inset-0 rounded-md overflow-hidden flex z-0">
                {/* 왼쪽 (음수 정신력) */}
                <div className="relative w-[150px] h-full">
                  <div
                    className={
                      `absolute top-0 bottom-0 right-[3px] bg-red-700 transition-[width] duration-300 ease-out` +
                      (mind < 0 && mindLeftWGap > 0 ? " rounded-l-md" : "")
                    }
                    style={{ width: `${mindLeftWGap}px` }}
                    aria-label="정신력(음수) 진행도"
                  />
                </div>
                {/* 오른쪽 (양수 정신력) */}
                <div className="relative w-[150px] h-full">
                  <div
                    className={
                      `absolute top-0 bottom-0 left-[3px] bg-cyan-600 transition-[width] duration-300 ease-out` +
                      (mind > 0 && mindRightWGap > 0 ? " rounded-r-md" : "")
                    }
                    style={{ width: `${mindRightWGap}px` }}
                    aria-label="정신력(양수) 진행도"
                  />
                </div>
                {/* 테두리 링 */}
                <div className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-black/10" />
              </div>

              {/* 2. 중앙 기준선 (Padding 무시하고 확장) */}
              {/* -top-2, -bottom-2는 부모의 p-2(0.5rem)를 상쇄하여 꽉 채움 */}
              <div className="absolute -top-2 -bottom-2 left-1/2 -translate-x-1/2 w-[3px] z-10 bg-primary-100 my-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
