"use client";

import React from "react";
import { Button } from "@material-tailwind/react";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";

const FilterHeader = () => {
  const resetIdentityOptions = useIdentityFilterStore(
    (state) => state.resetOptions
  );
  const resetEgoOptions = useEgoFilterStore((state) => state.resetOptions);
  const resetPassiveOptions = usePassiveFilterStore(
    (state) => state.resetOptions
  );

  const handleResetOptions = () => {
    resetIdentityOptions();
    resetEgoOptions();
    resetPassiveOptions();
    window.location.reload();
  };

  return (
    <div className="flex justify-between items-center mb-8">
      <span className="text-3xl lg:text-4xl">필터</span>
      <Button
        onClick={handleResetOptions}
        className="bg-primary-400 px-4 py-1 text-lg text-primary-100 hover:bg-primary-300 rounded"
        placeholder={undefined}
      >
        초기화
      </Button>
    </div>
  );
};

export default FilterHeader;
