// components/ModalLayout.tsx
"use client";

import { useEffect, PropsWithChildren, useRef } from "react";
import { createPortal } from "react-dom";
import { FaTimes } from "react-icons/fa";

interface ModalLayoutProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string; // 모달 박스 사이즈/여백 커스터마이즈용
}

export default function ModalLayout({
  isOpen,
  onClose,
  className,
  children,
}: PropsWithChildren<ModalLayoutProps>) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // ESC로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 모달 박스: 75% 뷰포트 제한, 내부 스크롤을 위한 flex 컨테이너 */}
      <div
        className={`
          relative bg-primary-400 rounded-2xl shadow-xl w-full
          md:max-w-[75vw] max-w-[90vw] max-h-[75vh] mx-auto overflow-hidden
          flex flex-col min-h-0
          ${className ?? ""}
        `}
      >
        {/* 닫기 버튼 */}
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-3 right-3 p-2 rounded-full hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-white/40"
        >
          <FaTimes className="text-primary-100 w-3 h-5" />
        </button>

        {/* 콘텐츠 영역: 내부만 세로 스크롤 */}
        <div className="p-4 overflow-y-auto flex-1 min-h-0 scrollbar-hide">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
