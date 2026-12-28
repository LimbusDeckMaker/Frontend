import { create } from "zustand";

interface NoticePopupState {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

/** 공지 팝업 표시 여부 — 팝업 뒤 영역은 노출로 세지 않는다 */
export const useNoticePopupStore = create<NoticePopupState>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen }),
}));
