"use client";
import { useState } from "react";

const navItems = [
  { label: "신고 목록", left: "left-[456px]" },
  { label: "차단 목록", left: "left-[589px]" },
];

export const FilterBar = (): JSX.Element => {
  const [searchValue, setSearchValue] = useState("");
  const [activeNav, setActiveNav] = useState<string | null>(null);

  return (
    <div className="flex items-start min-w-[842px]">
      <div className=" w-[842px] h-8 z-[1] flex gap-[13px]">
        <div className="w-[122px] h-8 relative">
          <div className="w-[120px] bg-primary-450 absolute top-0 left-0 h-8 rounded-[5px]" />
          <div className="absolute top-[5px] left-8 h-[22px] flex items-center justify-center  font-sans text-primary-100 text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap">
            Admin
          </div>
        </div>

        <div className="w-[709px] h-8 relative">
          {navItems.map((item) => (
            <div
              key={item.label}
              className={`absolute top-0 ${item.left} w-[120px] h-8 cursor-pointer`}
              onClick={() => setActiveNav(item.label)}
            >
              <div
                className={`w-[118px] absolute top-0 left-0 h-8 rounded-[5px] ${
                  activeNav === item.label ? "bg-primary-450" : "bg-primary-300"
                }`}
              />
              <div className="left-[calc(50.00%_-_34px)] justify-center text-primary-100 text-center absolute top-[5px] h-[22px] flex items-center  font-sans text-base tracking-[0] leading-[21.8px] whitespace-nowrap">
                {item.label}
              </div>
            </div>
          ))}

          <div className="absolute top-0 left-0 w-[441px] h-8 bg-primary-450 rounded-[5px]" />

          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="검색"
            className="left-3 text-primary-200 absolute top-[5px] h-[22px] flex items-center  font-sans text-base tracking-[0] leading-[21.8px] whitespace-nowrap bg-transparent border-none outline-none w-[415px] placeholder-primary-200"
          />
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
