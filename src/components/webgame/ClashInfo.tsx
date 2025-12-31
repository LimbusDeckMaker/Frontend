// c:\Users\Jiho Park\Github\Frontend\src\components\webgame\ClashInfo.tsx

import React from "react";

export default function ClashInfo() {
  return (
    <div className="w-full bg-primary-200 rounded-md p-3 mb-3 ">
      {/* 상단: 판정 성공 요구치 */}
      <div className="flex justify-between items-center mb-2  ">
        <h3 className="text-primary-100 text-3xl font-bold font-sans">
          판정 성공 요구치
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-red-900 font-bold text-base">매우 불리</span>
          <span className="text-red-900 text-3xl font-black leading-none font-excelsior">
            25
          </span>
        </div>
      </div>

      {/* 하단: 플레이어 스탯 및 코인 */}
      <div className="flex justify-between items-end bg-primary-400 p-3 rounded-md">
        <div className="flex flex-col">
          <div className="text-primary-100 font-bold text-lg ">
            플레이어 합 능력치
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">
              <span className="text-primary-200">기본</span>{" "}
              <span className="text-primary-100 font-excelsior">10</span>
            </span>
            <span className="text-xl font-bold">
              <span className="text-primary-200">코인</span>{" "}
              <span className="text-primary-100 font-excelsior">+5</span>
            </span>
            {/* 코인 위력 표시 (네모) */}
            <div className="flex gap-1 ml-1">
              <div className="w-5 h-5 bg-[#a0a0a0] border border-[#555]"></div>
              <div className="w-5 h-5 bg-[#a0a0a0] border border-[#555]"></div>
            </div>
          </div>
        </div>

        {/* 코인 아이콘 (팔각형) */}
        <div className="flex gap-1.5">
          {[1, 2, 3].map((_, i) => (
            <div key={i} className="relative w-10 h-10">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full drop-shadow-sm"
              >
                <polygon
                  points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"
                  fill="#ffd7ac"
                  stroke="#6b4e31"
                  strokeWidth="5"
                />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
