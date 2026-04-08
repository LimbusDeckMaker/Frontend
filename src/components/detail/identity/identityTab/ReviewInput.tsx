"use client";

import { useState } from "react";

const ReviewInput = () => {
  const [value, setValue] = useState("");

  return (
    <div className="flex gap-2 sm:gap-3 w-full">
      <div className="flex-1 min-w-0 bg-primary-450 rounded-[5px] h-8 flex items-center px-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="검색"
          className="w-full text-primary-200 font-sans text-sm sm:text-base leading-[21.8px] bg-transparent border-none outline-none placeholder-primary-200"
        />
      </div>
      <button
        type="button"
        className="h-8 px-3 sm:px-4 bg-primary-300 rounded-[5px] text-primary-100 font-sans text-sm sm:text-base leading-[21.8px] whitespace-nowrap flex-shrink-0"
      >
        게시하기
      </button>
    </div>
  );
};

export default ReviewInput;
