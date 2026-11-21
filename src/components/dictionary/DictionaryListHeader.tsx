"use client";

import React, { useState } from "react";
import { Button } from "@material-tailwind/react";
import DictionarySearchBar from "./DictionarySearchBar";
import FilterModal from "./FilterModal";

interface DictionaryListHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchAriaLabel: string;
  /** 모바일 필터 모달 안에 그릴 도감별 필터 (IdentityFilter·EgoFilter·PassiveFilter) */
  filter: React.ReactNode;
}

/** 도감 목록 상단 — 모바일 필터 버튼(+모달) · 밑줄형 검색 바 */
const DictionaryListHeader = ({
  searchTerm,
  onSearchChange,
  searchAriaLabel,
  filter,
}: DictionaryListHeaderProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3 lg:block">
        <Button
          className="h-8 lg:hidden shrink-0 bg-primary-400 py-0.5 px-4 text-lg text-primary-100 hover:bg-primary-300 rounded"
          onClick={() => setIsFilterOpen(true)}
          placeholder={undefined}
        >
          <span className="whitespace-nowrap">필터</span>
        </Button>

        <DictionarySearchBar
          value={searchTerm}
          onChange={onSearchChange}
          ariaLabel={searchAriaLabel}
        />
      </div>

      <FilterModal isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)}>
        {filter}
      </FilterModal>
    </>
  );
};

export default DictionaryListHeader;
