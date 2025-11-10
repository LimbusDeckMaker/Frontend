'use client';
import { useState } from 'react';
import Header from '@/components/webgame/Header';
import DialogBox from '@/components/webgame/DialogBox';
import ChoiceList from '@/components/webgame/ChoiceList';
import InventoryModal from '@/components/webgame/InventoryModal';

export default function Page() {
  const [stats, setStats] = useState({ hp: 80, mp: 50, str: 20 });
  const [choicesOpen, setChoicesOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);

  return (
    <div className="flex flex-col items-center bg-[#6D421A] text-white py-4 space-y-4">
      <Header 
        stats={stats} 
        onInventoryToggle={() => setInventoryOpen(!inventoryOpen)}
        inventoryOpen={inventoryOpen}
      />

      {/* 메인 */}
      <main className="flex flex-row w-full h-[650px] bg-transparent rounded-lg overflow-hidden">
        {/* 이미지 */}
        <div className="py-4 w-2/5 flex justify-center items-center bg-transparent">
          <img
            src="https://plus.unsplash.com/premium_photo-1661434779070-cf8fc0e253ab?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1472"
            alt="character"
            className="w-full h-full rounded-r-lg object-cover"
          />
        </div>

        {/* 텍스트, 선택지 */}
        <div className="w-3/5 p-4 flex flex-col relative">
          <DialogBox choicesOpen={choicesOpen} />
          <ChoiceList open={choicesOpen} onToggle={() => setChoicesOpen(!choicesOpen)} />
          
          {/* 가방 모달 */}
          <InventoryModal isOpen={inventoryOpen} onClose={() => setInventoryOpen(false)} />
        </div>
      </main>
      {/* 테스트용, 나중에 제거 
      <div className="flex space-x-4 bg-gray-800 p-4 rounded-lg">
        <div>
          <label>HP (0-100):</label>
          <input
            type="number"
            min="0"
            max="100"
            value={stats.hp}
            onChange={(e) => setStats({ ...stats, hp: Number(e.target.value) })}
            className="ml-2 w-16 bg-gray-700 border border-gray-600 rounded px-2"
          />
        </div>
        <div>
          <label>MP (-45~45):</label>
          <input
            type="number"
            min="-45"
            max="45"
            value={stats.mp}
            onChange={(e) => setStats({ ...stats, mp: Number(e.target.value) })}
            className="ml-2 w-16 bg-gray-700 border border-gray-600 rounded px-2"
          />
        </div>
        <div>
          <label>STR:</label>
          <input
            type="number"
            value={stats.str}
            onChange={(e) => setStats({ ...stats, str: Number(e.target.value) })}
            className="ml-2 w-16 bg-gray-700 border border-gray-600 rounded px-2"
          />
        </div>
      </div> */}
    </div>
    
  );
}