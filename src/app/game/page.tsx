'use client';
import { useState } from 'react';
import Header from '@/components/webgame/Header';
import DialogBox from '@/components/webgame/DialogBox';
import ChoiceList from '@/components/webgame/ChoiceList';

export default function Page() {
  const [stats, setStats] = useState({ hp: 80, mp: 50, str: 20 });
  const [choicesOpen, setChoicesOpen] = useState(false);

  return (
    <div className="flex flex-col items-center bg-gray-950 min-h-screen text-white p-4 space-y-4">
      <Header stats={stats} />

      {/* 메인 */}
      <main className="flex flex-row w-full max-w-5xl h-[60vh] bg-gray-800 rounded-lg overflow-hidden">
        {/* 이미지 */}
        <div className="w-1/2 flex justify-center items-center bg-gray-700">
          <img
            src="https://placekitten.com/400/400"
            alt="character"
            className="rounded-lg shadow-lg max-h-full object-contain"
          />
        </div>

        {/* 텍스트, 선택지 */}
        <div className="w-1/2 p-4 flex flex-col">
          <DialogBox choicesOpen={choicesOpen} />
          <ChoiceList open={choicesOpen} onToggle={() => setChoicesOpen(!choicesOpen)} />
        </div>
      </main>

      {/* 테스트용, 나중에 제거 */}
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
      </div>
    </div>
  );
}