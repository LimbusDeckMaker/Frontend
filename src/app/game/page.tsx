'use client';
import { useState } from 'react';
import MapInfo from '@/components/webgame/MapInfo';
import DialogBox from '@/components/webgame/DialogBox';
import ChoiceList from '@/components/webgame/ChoiceList';
import InventoryModal from '@/components/webgame/InventoryModal';
import SettingsModal from '@/components/webgame/SettingsModal';
import HeaderButton from '@/components/webgame/HeaderButton';
import StatsBar from '@/components/webgame/StatsBar';
import EncounterImage from '@/components/webgame/EncounterImage';

export default function Page() {
  const [stats, setStats] = useState({ hp: 80, mp: 50, str: 20 });
  const [choicesOpen, setChoicesOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="w-[1100px] h-[800px] bg-[#3A2716] text-white p-4 relative">
      <div className="grid grid-cols-[4fr_5fr] grid-rows-[1fr_10fr] h-full gap-4">
        <MapInfo>

        </MapInfo>
        <div className="flex w-full bg-[#996633] items-center gap-4 px-4">
          <div className="flex-1">
            <StatsBar hp={stats.hp} mp={stats.mp} />
          </div>
          <HeaderButton
            stats={stats}
            onInventoryToggle={() => setInventoryOpen(!inventoryOpen)}
            inventoryOpen={inventoryOpen}
            onSettingsToggle={() => setSettingsOpen(!settingsOpen)}
            settingsOpen={settingsOpen}
          />
        </div>
        <EncounterImage />
        <div className="flex flex-col min-h-0 p-4 rounded-[4px] relative bg-[#281910]">
          <DialogBox choicesOpen={choicesOpen} />
          <ChoiceList open={choicesOpen} onToggle={() => setChoicesOpen(!choicesOpen)} />
        </div>
      </div>

      {/* 모달들 - 최상위 div 오른쪽에 배치 */}
      {inventoryOpen && (
        <div className="absolute right-8 top-32 z-30">
          <InventoryModal isOpen={inventoryOpen} onClose={() => setInventoryOpen(false)} />
        </div>
      )}
      
      {settingsOpen && (
        <div className="absolute right-8 top-32 z-30">
          <SettingsModal onClose={() => setSettingsOpen(false)} />
        </div>
      )}
    </div>
  );
}