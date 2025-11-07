// src/components/game/GameStatus.tsx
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
  console.log(mindLeftWGap);
  return (
    <div className="w-fit rounded-md py-2 px-3 bg-primary-400">
      <div className="flex items-center gap-3 mb-2">
        <span className="shrink-0 w-14 text-[19px] text-primary-100 font-sansBold">
          체력
        </span>
        <div className="flex items-stretch gap-2 rounded-lg bg-primary-100 p-1">
          <span className="shrink-0 w-12 h-6 px-2 rounded-md text-[19px] font-sansBold text-red-800 text-center flex items-center justify-center">
            {hp}
          </span>
          <div className="shrink-0 w-[300px] h-6 rounded-lg bg-primary-100 relative overflow-hidden">
            <div
              className="h-full bg-red-800 rounded-lg transition-[width] duration-300 ease-out"
              style={{ width: `${hpPct}%` }}
              aria-label="체력 진행도"
            />
            <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/10" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="shrink-0 w-14 text-[19px] text-primary-100 font-sansBold">
          정신력
        </span>
        <div className="flex items-stretch gap-2 rounded-lg bg-primary-100 p-1">
          <span
            className={`shrink-0 w-12 h-6 px-2 rounded-md text-[19px] font-sansBold text-center flex items-center justify-center ${
              mind < 0 ? "text-red-800" : "text-cyan-600"
            }`}
          >
            {mind}
          </span>

          <div className="shrink-0 w-[300px] h-6 rounded-lg bg-primary-100 relative overflow-hidden flex">
            <div className="relative w-[150px] h-full">
              <div
                className="absolute top-0 bottom-0 right-[3px] bg-red-800 rounded-lg transition-[width] duration-300 ease-out"
                style={{ width: `${mindLeftWGap}px` }}
                aria-label="정신력(음수) 진행도"
              />
            </div>
            <div className="relative w-[150px] h-full">
              <div
                className="absolute top-0 bottom-0 left-[3px] bg-cyan-600 rounded-lg transition-[width] duration-300 ease-out"
                style={{ width: `${mindRightWGap}px` }}
                aria-label="정신력(양수) 진행도"
              />
            </div>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[3px] h-[13px] bg-cyan-600 z-10 rounded-sm" />
            <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/10" />
          </div>
        </div>
      </div>
    </div>
  );
}
