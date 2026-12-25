"use client";
import React, { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getNotice } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import type { Notice as NoticeItem } from "@/interfaces/main";
import { useSectionView } from "@/hooks/useSectionView";
import { trackEvent } from "@/lib/analytics";

/** 최신 공지만 노출 — 초과분(오래된 것)은 숨김 */
const MAX_NOTICE_COUNT = 4;

/** "2026-03-25" → "2026.3.25." */
const formatNoticeDate = (date?: string) =>
  date ? `${date.split("-").map(Number).join(".")}.` : "";

/** 구분선 — md 이상 시안은 사선(1440px 폭에서 오른쪽이 8px 내려감 ≈0.32°), 모바일은 수평 */
const NoticeDivider = () => (
  <div aria-hidden="true" className="h-px w-full bg-primary-100/50 md:rotate-[0.32deg]" />
);

const NoticeStatus = ({ children }: { children: React.ReactNode }) => (
  <li className="flex h-[calc(var(--u)*82)] items-center font-pretendard-light text-[calc(var(--u)*16)] text-primary-100/70 md:h-[calc(var(--u)*132)] md:pl-[calc(var(--u)*20)] md:text-[calc(var(--u)*32)]">
    {children}
  </li>
);

const Notice = () => {
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(null);
  const panelIdPrefix = useId();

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

  const sectionRef = useSectionView<HTMLDivElement>(
    "notice_list",
    !isLoading && !error && notices.length > 0
  );

  /** 같은 공지를 다시 누르면 접힘, 다른 공지를 누르면 그 공지만 펼침 */
  const handleNoticeClick = (notice: NoticeItem) => {
    if (openNoticeId !== notice.id) {
      trackEvent("notice_open", { notice_id: String(notice.id) });
    }
    setOpenNoticeId((prev) => (prev === notice.id ? null : notice.id));
  };

  return (
    // --u: 시안 1px → 컴포넌트 폭 기준 길이. 모바일 시안(390px)의 콘텐츠 폭 350 기준 / md 이상 시안 1440px 기준(좁은 화면 하한 0.4px)
    <div ref={sectionRef} className="mb-4 w-full text-primary-100 [--u:calc(100cqw/350)] [container-type:inline-size] md:[--u:max(calc(100cqw/1440),0.4px)]">
      {/* 헤더 */}
      <h2 className="flex items-center pb-[calc(var(--u)*62)] font-pretendard-light text-[calc(var(--u)*48)] leading-none text-primary-200 md:h-[calc(var(--u)*132)] md:pb-0 md:text-[calc(var(--u)*108)] md:tracking-[0.6em]">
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
          notices.slice(0, MAX_NOTICE_COUNT).map((notice) => {
            const isOpen = openNoticeId === notice.id;
            const panelId = `${panelIdPrefix}-${notice.id}`;
            return (
              <li key={notice.id}>
                <button
                  type="button"
                  onClick={() => handleNoticeClick(notice)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex h-[calc(var(--u)*82)] w-full items-center gap-[calc(var(--u)*16)] text-left transition-colors hover:bg-primary-100/5 md:h-[calc(var(--u)*132)] md:gap-[calc(var(--u)*40)] md:pl-[calc(var(--u)*20)] md:pr-[calc(var(--u)*10)]"
                >
                  <span className="min-w-0 flex-1 truncate font-pretendard-light text-[calc(var(--u)*16)] md:text-[calc(var(--u)*32)]">
                    {notice.title}
                  </span>
                  <span className="shrink-0 font-pretendard-regular text-[calc(var(--u)*16)] md:text-[calc(var(--u)*36)]">
                    {formatNoticeDate(notice.date)}
                  </span>
                </button>
                {/* 아코디언 패널 — grid 행 높이(0fr ↔ 1fr)로 펼침/접힘. 접힌 동안은 invisible로 포커스·읽기 제외 */}
                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-[grid-template-rows,visibility] duration-300 ${
                    isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    {/* 본문은 일반 텍스트 — 줄바꿈은 whitespace-pre-line으로 표시(HTML로 삽입하지 않음, XSS 방지) */}
                    <div className="whitespace-pre-line pb-[calc(var(--u)*20)] font-pretendard-regular text-[calc(var(--u)*16)] text-primary-200 md:pb-[calc(var(--u)*40)] md:pl-[calc(var(--u)*20)] md:pr-[calc(var(--u)*10)] md:text-[calc(var(--u)*27)]">
                      {notice.content}
                    </div>
                  </div>
                </div>
                <NoticeDivider />
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
};

export default Notice;
