"use client";

import React from "react";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** 모달 안에 그릴 도감별 필터 (IdentityFilter·EgoFilter·PassiveFilter) */
  children: React.ReactNode;
}

/** 모바일 도감 필터 모달 — 아래에서 올라오는 시트, 배경 클릭·× 버튼으로 닫기 */
const FilterModal = ({ isOpen, onClose, children }: FilterModalProps) => {
  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={handleBackgroundClick}
    >
      {/* 화면보다 길면 내부 스크롤 */}
      <div
        className={`bg-primary-500 p-0 h-5/6 rounded-lg w-11/12 max-w-sm transition-transform duration-300 max-h-screen overflow-y-auto ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex justify-end items-center m-0 p-2 pb-0">
          <button
            type="button"
            aria-label="필터 닫기"
            onClick={onClose}
            className="text-primary-100 hover:text-primary-200 text-2xl"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default FilterModal;
