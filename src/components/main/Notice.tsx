"use client";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getNotice } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import type { Notice as NoticeItem } from "@/interfaces/main";
import ModalLayout from "../../ui/ModalLayout";

/** 최신 공지만 노출 — 초과분(오래된 것)은 숨김 */
const MAX_NOTICE_COUNT = 4;

/** "2026-03-25" → "2026.3.25." */
const formatNoticeDate = (date?: string) =>
  date ? `${date.split("-").map(Number).join(".")}.` : "";

/** 시안의 사선 구분선 — 1440px 폭에서 오른쪽이 8px 내려감(≈0.32°) */
const NoticeDivider = () => (
  <div aria-hidden="true" className="h-px w-full rotate-[0.32deg] bg-primary-100/50" />
);

const NoticeStatus = ({ children }: { children: React.ReactNode }) => (
  <li className="flex h-[calc(var(--u)*132)] items-center pl-[calc(var(--u)*20)] font-pretendard-light text-[calc(var(--u)*32)] text-primary-100/70">
    {children}
  </li>
);

const Notice = () => {
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: notices = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: MAIN_KEYS.notice,
    queryFn: getNotice,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const handleNoticeClick = (notice: NoticeItem) => {
    setSelectedNotice(notice);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNotice(null);
  };
  return (
    // --u: 시안(1440px) 1px → 컴포넌트 폭 기준 길이. 좁은 화면 하한 0.4px
    <div className="mb-4 w-full text-primary-100 [--u:max(calc(100cqw/1440),0.4px)] [container-type:inline-size]">
      {/* 헤더 */}
      <h2 className="flex h-[calc(var(--u)*132)] items-center font-pretendard-light text-[calc(var(--u)*108)] leading-none tracking-[0.6em] text-primary-200">
        Notice
      </h2>
      <NoticeDivider />

      {/* 공지 리스트 */}
      <ul>
        {isLoading ? (
          <NoticeStatus>로딩 중...</NoticeStatus>
        ) : error ? (
          <NoticeStatus>공지를 불러올 수 없습니다.</NoticeStatus>
        ) : notices.length === 0 ? (
          <NoticeStatus>공지가 없습니다.</NoticeStatus>
        ) : (
          notices.slice(0, MAX_NOTICE_COUNT).map((notice) => (
            <li key={notice.id}>
              <button
                type="button"
                onClick={() => handleNoticeClick(notice)}
                className="flex h-[calc(var(--u)*132)] w-full items-center gap-[calc(var(--u)*40)] pl-[calc(var(--u)*20)] pr-[calc(var(--u)*10)] text-left transition-colors hover:bg-primary-100/5"
              >
                <span className="min-w-0 flex-1 truncate font-pretendard-light text-[calc(var(--u)*32)]">
                  {notice.title}
                </span>
                <span className="shrink-0 font-pretendard-regular text-[calc(var(--u)*36)]">
                  {formatNoticeDate(notice.date)}
                </span>
              </button>
              <NoticeDivider />
            </li>
          ))
        )}
      </ul>
      {/* 모달 */}
      <ModalLayout
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        className="!max-w-[800px] md:!max-w-[800px]"
      >
        {selectedNotice && (
          <div className="">
            {/* 모달 헤더 - 제목 */}
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-xl font-semibold text-primary-100 md:text-2xl">
                {selectedNotice?.title || ""}
              </h2>
            </div>

            {/* 공지 내용 */}
            <div className="space-y-4">
              {/* 내용 박스 */}
              <div className="min_h-[200px] relative rounded-[15px] bg-primary-450 p-[10px]">
                <div
                  className="font-sansMedium mb-8 text-base leading-[20px] text-primary-100"
                  dangerouslySetInnerHTML={{
                    __html: (selectedNotice?.content || "").replace(
                      /\n/g,
                      "<br />"
                    ),
                  }}
                />
                {/* 날짜 - 오른쪽 하단 */}
                <div className="font-sansMedium absolute bottom-[15px] right-[20px] text-base text-primary-300">
                  {formatNoticeDate(selectedNotice.date)}
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalLayout>
    </div>
  );
};

export default Notice;
