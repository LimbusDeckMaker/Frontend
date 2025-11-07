"use client";
import { useState } from "react";
import StatsBar from "./StatsBar";

export default function Header({ stats }: { stats: { hp: number; mp: number; str: number } }) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <header className="w-full flex justify-between items-center bg-gray-900 text-white px-6 py-3 border-b border-gray-700">
      <div className="flex items-center space-x-6">
        <div className="text-lg font-bold">📍리에테 평원</div>
        <div className="text-sm text-gray-300">🕓 12:34</div>
      </div>

      <div className="flex items-center space-x-4">
        <StatsBar hp={stats.hp} mp={stats.mp} />
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded"
        >
          ⚙ 설정
        </button>
        <button className="bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded">🎒 가방</button>
      </div>

      {showSettings && (
        <div className="absolute right-6 top-14 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 text-sm z-10">
          <div className="flex flex-col gap-3">
            <div className="font-bold border-b border-gray-600 pb-1">설정</div>
            <div>
              <label className="text-sm">BGM</label>
              <input type="range" min={0} max={100} defaultValue={60} className="w-full" />
            </div>
            <div>
              <label className="text-sm">효과음</label>
              <input type="range" min={0} max={100} defaultValue={80} className="w-full" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
