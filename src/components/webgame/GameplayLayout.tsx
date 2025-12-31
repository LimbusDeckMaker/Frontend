"use client";

import { useState } from "react";
import MapInfo from "./MapInfo";
import DialogBox from "./DialogBox";
import ChoiceList from "./ChoiceList";
import InventoryModal from "./InventoryModal";
import SettingsModal from "./SettingsModal";
import SlidingPanel from "./SlidingPanel";
import HeaderButton from "./HeaderButton";
import GameStatus from "../game/GameStatus";
import EncounterImage from "./EncounterImage";
import ClashInfo from "./ClashInfo";

export default function GameplayLayout() {
  const [stats, setStats] = useState({ hp: 80, mp: 50, str: 20 });

  const [choicesOpen, setChoicesOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="w-[1100px] h-[700px] bg-[#3A2716] text-white p-4 relative">
      <div className="grid grid-cols-[4fr_5fr] grid-rows-[1fr_10fr] h-full gap-4">
        {/* 왼쪽 상단 */}
        <MapInfo />

        {/* 스탯바 + 버튼 */}
        <div className="flex w-full items-stretch gap-4 ">
          <div className="flex-1">
            <GameStatus hp={100} hpMax={100} mind={45} mindMax={45} />
          </div>

          <HeaderButton
            stats={stats}
            inventoryOpen={inventoryOpen}
            onInventoryToggle={() => setInventoryOpen(!inventoryOpen)}
            settingsOpen={settingsOpen}
            onSettingsToggle={() => setSettingsOpen(!settingsOpen)}
          />
        </div>

        {/* 이미지 */}
        <EncounterImage />

        {/* 오른쪽 하단 */}
        <div className="flex flex-col min-h-0 ">
          <ClashInfo />
          <div className="rounded-[4px] relative bg-[#281910] overflow-hidden">
            <DialogBox choicesOpen={choicesOpen} />
            <ChoiceList
              open={choicesOpen}
              onToggle={() => setChoicesOpen(!choicesOpen)}
            />
          </div>
        </div>
      </div>

      {/* 패널들 */}
      <SlidingPanel
        open={inventoryOpen}
        onClose={() => setInventoryOpen(false)}
        width="w-80"
      >
        <InventoryModal />
      </SlidingPanel>

      <SlidingPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        width="w-64"
      >
        <SettingsModal />
      </SlidingPanel>
    </div>
  );
}
