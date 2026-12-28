"use client";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import { useNoticePopupStore } from "@/zustand/useNoticePopupStore";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { getNotice } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";

/** '다시 보지 않기'로 닫은 공지 id — 더 최신 공지(다른 id)가 오면 다시 노출 */
const DISMISSED_NOTICE_ID_KEY = "dismissed-notice-id";

const noopSubscribe = () => () => {};
const getDismissedNoticeId = () => {
  try {
    return localStorage.getItem(DISMISSED_NOTICE_ID_KEY);
  } catch {
    return null; // 접근 불가(프라이빗 모드 등) — 그냥 노출
  }
};
/** 서버/하이드레이션 시점엔 저장값을 모름 → undefined로 두고 팝업 숨김 */
const getServerDismissedNoticeId = () => undefined;

const DIM_VARIANTS: Variants = {
  closed: { opacity: 0 },
  open: { opacity: 1 },
};
/** 절반 높이부터 아래로 펼침 / 닫을 땐 절반까지 접히며 사라짐 — clip-path라 글자 찌그러짐 없음 */
const POPUP_VARIANTS: Variants = {
  closed: {
    clipPath: "inset(0% 0% 50% 0%)",
    opacity: 0,
    transition: { duration: 0.3, ease: "easeIn" },
  },
  open: {
    clipPath: "inset(0% 0% 0% 0%)",
    opacity: 1,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const PopupLine = () => (
  <div aria-hidden="true" className="h-px w-full bg-primary-100" />
);

/** 메인 진입 시 최신 공지(Notice 리스트와 같은 쿼리의 첫 항목) 팝업 */
const NoticePopup = () => {
  const [isClosed, setIsClosed] = useState(false);
  const [isDontShowChecked, setIsDontShowChecked] = useState(false);
  const titleId = useId();
  const dismissedNoticeId = useSyncExternalStore(
    noopSubscribe,
    getDismissedNoticeId,
    getServerDismissedNoticeId
  );

  const { data: notices = [] } = useQuery({
    queryKey: MAIN_KEYS.notice,
    queryFn: getNotice,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });
  const latestNotice = notices[0];
  const isOpen =
    !!latestNotice &&
    !isClosed &&
    dismissedNoticeId !== undefined &&
    dismissedNoticeId !== String(latestNotice.id);

  const noticeId = isOpen ? String(latestNotice.id) : null;
  const viewedRef = useRef(false);
  const closedRef = useRef(false);
  const setIsPopupOpen = useNoticePopupStore((state) => state.setIsOpen);

  useEffect(() => {
    if (noticeId === null) return;
    setIsPopupOpen(true);
    if (!viewedRef.current) {
      viewedRef.current = true;
      trackEvent("notice_popup_view", { notice_id: noticeId });
    }
    return () => setIsPopupOpen(false);
  }, [noticeId, setIsPopupOpen]);

  const handleClose = () => {
    // 닫힘 애니메이션 중 다시 눌려도 1회만 전송
    if (!closedRef.current && latestNotice) {
      closedRef.current = true;
      trackEvent("notice_popup_close", {
        notice_id: String(latestNotice.id),
        dont_show_again: isDontShowChecked ? "yes" : "no",
      });
    }
    if (isDontShowChecked && latestNotice) {
      try {
        localStorage.setItem(DISMISSED_NOTICE_ID_KEY, String(latestNotice.id));
      } catch {
        // 저장 실패 시 다음 진입에 다시 노출될 뿐
      }
    }
    setIsClosed(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <AnimatePresence>
      {isOpen && latestNotice && (
        // z-40: 헤더(z-50)는 dim 위에 남김 (시안)
        // data-notice-popup: 헤더 nav dim이 이 속성을 감지해 숨김 — 팝업 dim과 겹쳐 두 겹으로 어두워지지 않게
        <motion.div
          data-notice-popup
          initial="closed"
          animate="open"
          exit="closed"
          className="fixed inset-0 z-40 flex items-start justify-center px-5 pt-20 md:items-center md:px-8 md:pt-0"
        >
          <motion.div
            aria-hidden="true"
            onClick={handleClose}
            variants={DIM_VARIANTS}
            className="absolute inset-0 bg-primary-500/70"
          />

          <motion.div
            variants={POPUP_VARIANTS}
            className="relative flex w-full max-w-[1296px] flex-col gap-[10px]"
          >
            <PopupLine />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="font-pretendard-regular flex max-h-[calc(100dvh-8rem)] min-h-[226px] flex-col border border-primary-100 bg-[#070402] p-[35px] md:min-h-[649px] md:p-16"
            >
              <div className="flex items-start justify-between gap-4">
                <h2
                  id={titleId}
                  className="text-xl text-primary-100 md:text-[32px] md:leading-tight"
                >
                  {latestNotice.title}
                </h2>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="공지 닫기"
                  className="shrink-0 text-xl leading-none text-primary-100 md:text-[32px]"
                >
                  X
                </button>
              </div>

              {/* 본문은 일반 텍스트 — 줄바꿈은 whitespace-pre-line (HTML 삽입 X) */}
              <p className="mt-4 min-h-0 flex-1 overflow-y-auto whitespace-pre-line text-base text-primary-200 md:mt-6 md:text-2xl">
                {latestNotice.content}
              </p>

              <label className="mt-6 flex cursor-pointer items-center gap-2 self-end text-xl text-primary-100 md:text-2xl">
                <input
                  type="checkbox"
                  checked={isDontShowChecked}
                  onChange={(e) => setIsDontShowChecked(e.target.checked)}
                  className="size-[19px] cursor-pointer appearance-none rounded-[1px] border border-primary-100 bg-[#070402] checked:bg-primary-100 md:size-3"
                />
                다시 보지 않기
              </label>
            </div>
            <PopupLine />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NoticePopup;
