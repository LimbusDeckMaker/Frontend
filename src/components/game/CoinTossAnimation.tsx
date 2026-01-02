"use client";

import React from "react";
import useStore from "@/zustand/store";

const CoinTossAnimation: React.FC = () => {
  const {
    gameStatusState: { mind },
    clashState: { isClashing },
    setClashState,
  } = useStore();

  const probability = (2 / 225) * mind + 0.5;

  const onStart = () => {
    setClashState({ isClashing: true, triggerClash: true });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <>
        <div className="text-primary-100 text-[10px] font-bold opacity-80">
          앞면 확률: {(probability * 100).toFixed(1)}%
        </div>
        <button
          onClick={onStart}
          disabled={isClashing}
          className="bg-[#4a3424] text-[#d4af77] px-3 py-1 rounded font-bold text-xs border border-[#6b4e31] hover:enabled:bg-[#5a4234] disabled:opacity-50 transition-colors"
        >
          합 진행
        </button>
      </>
    </div>
  );
};

export default CoinTossAnimation;
