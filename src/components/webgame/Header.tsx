"use client";
import { useState } from "react";
import StatsBar from "./StatsBar";
import SettingsModal from "./SettingsModal";

export default function Header({
  stats,
  onInventoryToggle,
  inventoryOpen,
}: {
  stats: { hp: number; mp: number; str: number };
  onInventoryToggle: () => void;
  inventoryOpen: boolean;
}) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <header className="relative w-full flex h-24 justify-between items-center bg-transparent space-x-4">
      <div className="flex items-stretch w-2/5 h-24">
        {/* 이름 */}
        <div className="flex flex-col justify-center bg-[#ffd7ac] text-[#8c5a2e] rounded-r-lg px-4 py-2 flex-1">
          <div className="text-lg font-extrabold tracking-tight">이벤트 이름</div>
          <div className="text-3xl font-black leading-tight mt-1">K사 뒷골목</div>
        </div>

        {/* 시간, 날짜  */}
        <div className="flex flex-col justify-between ml-4 text-lg text-[#8c5a2e] w-24 flex-none">
          <div className="bg-[#ffd7ac] px-4 py-2 rounded-md text-center font-bold">Day 2</div>
          <div className="bg-[#ffd7ac] px-4 py-2 rounded-md text-center font-bold">12:34</div>
        </div>
      </div>

      <div className="flex items-stretch justify-between w-3/5 h-24 ">
        <div />

        <div className="flex flex-col justify-between ml-4 text-lg text-[#8c5a2e]">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-3 py-1 rounded ${showSettings ? "bg-[#ffd7ac]" : "bg-[#ffd7ac] hover:bg-[#e9bf92]"
              }`}
          >
            ⚙ 설정
          </button>

          <button
            onClick={onInventoryToggle}
            className={`px-3 py-1 rounded ${inventoryOpen ? "bg-[#ffd7ac]" : "bg-[#ffd7ac] hover:bg-[#e9bf92]"
              }`}
          >
            🎒 가방
          </button>

        </div>



        {/* 설정 모달 */}
        {showSettings && (
          <div className="absolute right-0 top-full mt-2">
            <SettingsModal onClose={() => setShowSettings(false)} />
          </div>
        )}
      </div>
    </header>
  );
}
