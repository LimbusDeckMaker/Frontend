"use client";
import { useState } from "react";
import StatsBar from "./StatsBar";
import SettingsModal from "./SettingsModal";

export default function MapInfo() {


  return (
    <header className="relative flex justify-between w-full h-[120px] p-3 items-stretch rounded-[4px] bg-[#996633] ">
      {/* 이름 */}
      <div className="flex flex-col h-full justify-center flex-1 rounded-r-lg">
        <div className="text-lg font-extrabold tracking-tight text-[#6D421A]">이벤트 이름</div>
        <div className="text-5xl font-black leading-tight mt-1 text-[#FFD7AC]">가나다라마바사</div>
      </div>

      {/* 시간, 날짜  */}
      <div className="flex flex-col justify-between w-24 ml-4 text-lg text-[#FFD7AC]">
        <div className="bg-[#6D421A] p-2 rounded-md text-center font-bold">Day 2</div>
        <div className="bg-[#6D421A] p-2 rounded-md text-center font-bold">12:34</div>
      </div>
    </header>
  );
}
