'use client';
import { useState } from 'react';
import MapInfo from '@/components/webgame/MapInfo';
import DialogBox from '@/components/webgame/DialogBox';
import ChoiceList from '@/components/webgame/ChoiceList';
import InventoryModal from '@/components/webgame/InventoryModal';
import SettingsModal from '@/components/webgame/SettingsModal';
import SlidingPanel from '@/components/webgame/SlidingPanel';
import HeaderButton from '@/components/webgame/HeaderButton';
import StatsBar from '@/components/webgame/StatsBar';
import EncounterImage from '@/components/webgame/EncounterImage';

export default function Page() {
  const [stats, setStats] = useState({ hp: 80, mp: 50, str: 20 });

  const [choicesOpen, setChoicesOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="w-[1100px] h-[700px] bg-[#3A2716] text-white p-4 relative">
      <div className="grid grid-cols-[4fr_5fr] grid-rows-[1fr_10fr] h-full gap-4">
        
        {/* 왼쪽 상단 - 맵 */}
        <MapInfo />

        {/* 스탯바 + 버튼들 */}
        <div className="flex w-full bg-[#996633] items-center gap-4 px-4">
          <div className="flex-1">
            <StatsBar hp={stats.hp} mp={stats.mp} />
          </div>

          <HeaderButton
            stats={stats}
            inventoryOpen={inventoryOpen}
            onInventoryToggle={() => setInventoryOpen(!inventoryOpen)}
            settingsOpen={settingsOpen}
            onSettingsToggle={() => setSettingsOpen(!settingsOpen)}
          />
        </div>

        {/* 왼쪽 하단 - 이미지 */}
        <EncounterImage />

        {/* 오른쪽 하단 - 다이얼로그 / 선택지 */}
        <div className="flex flex-col min-h-0 p-4 rounded-[4px] relative bg-[#281910]">
          <DialogBox choicesOpen={choicesOpen} />
          <ChoiceList open={choicesOpen} onToggle={() => setChoicesOpen(!choicesOpen)} />
        </div>
      </div>

      {/*슬라이딩 패널들*/}

      {/* 가방 패널 */}
      <SlidingPanel
        open={inventoryOpen}
        onClose={() => setInventoryOpen(false)}
        width="w-80"
      >
        <InventoryModal />
      </SlidingPanel>

      {/* 설정 패널 */}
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
