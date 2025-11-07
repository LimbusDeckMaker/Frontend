"use client";

import { useState } from "react";
import GameStatus from "@/components/game/GameStatus";

type Props = {
  hpMax?: number;
  mindMax?: number;
  initialHp?: number;
  initialMind?: number;
};

export default function WebGameClient({
  hpMax = 100,
  mindMax = 45,
  initialHp = 100,
  initialMind = 45,
}: Props) {
  const [hp, setHp] = useState(initialHp);
  const [mind, setMind] = useState(initialMind);

  return (
    <div>
      <GameStatus hp={hp} hpMax={hpMax} mind={mind} mindMax={mindMax} />

      {/* 버튼 영역 */}
      <div className="mt-4 flex flex-wrap gap-3">
        {/* HP 제어 */}
        <button
          onClick={() => setHp((prev) => Math.min(prev + 10, hpMax))}
          className="px-3 py-2 rounded-md bg-green-700 text-white hover:bg-green-600 transition"
        >
          HP +10
        </button>
        <button
          onClick={() => setHp((prev) => Math.max(prev - 10, 0))}
          className="px-3 py-2 rounded-md bg-red-700 text-white hover:bg-red-600 transition"
        >
          HP -10
        </button>

        {/* 정신력 제어 */}
        <button
          onClick={() => setMind((prev) => Math.min(prev + 10, mindMax))}
          className="px-3 py-2 rounded-md bg-cyan-700 text-white hover:bg-cyan-600 transition"
        >
          정신력 +10
        </button>
        <button
          onClick={() => setMind((prev) => Math.max(prev - 10, -mindMax))}
          className="px-3 py-2 rounded-md bg-purple-700 text-white hover:bg-purple-600 transition"
        >
          정신력 -10
        </button>
      </div>
    </div>
  );
}
