"use client";

import React from "react";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** 모달 안에 그릴 도감별 필터 (IdentityFilterPanel·EgoFilter·PassiveFilter) */
  children: React.ReactNode;
  /** true면 시안의 전체 화면 시트(좌우 20px 여백), false면 기존 하단 시트 카드 */
  isFullScreen?: boolean;
}

/** 모바일 도감 필터 모달 — 배경 클릭·× 버튼으로 닫기 */
const FilterModal = ({
  isOpen,
  onClose,
  children,
  isFullScreen = false,
}: FilterModalProps) => {
  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const closeButton = (
    <button
      type="button"
      aria-label="필터 닫기"
      onClick={onClose}
      className="text-primary-100 hover:text-primary-200 text-2xl"
    >
      &times;
    </button>
  );

  if (isFullScreen) {
    return (
      // TODO(시안 확인 필요): 시안에 닫기 버튼이 없어 상단 여백 영역에 ×를 임의 배치
      <div
        className={`scrollbar-primary fixed inset-0 z-50 overflow-y-auto bg-[#090503] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="px-5 pb-16 pt-6">
          <div className="flex h-11 items-center justify-end">{closeButton}</div>
          <div className="pt-8">{children}</div>
        </div>
      </div>
    );
  }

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
          {closeButton}
        </div>
        {children}
      </div>
    </div>
  );
};

export default FilterModal;
