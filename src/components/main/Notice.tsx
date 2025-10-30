"use client";
import React, { useState } from "react";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { fetchNotice } from "@/api/mainApi";
import { loadNoticeCache, loadNoticeCacheSync } from "@/utils/cacheUtils";
import ModalLayout from "@/ui/ModalLayout";

interface NoticeItem {
  id: number;
  title: string;
  content: string;
  date: string;
}

const Notice = () => {
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: noticeData,
    isLoading,
    error,
  } = useCacheFirstQuery<NoticeItem[]>({
    queryKey: ["notice"],
    apiFn: fetchNotice,
    cacheLoader: loadNoticeCache as () => Promise<NoticeItem[] | null>,
    syncCacheLoader: loadNoticeCacheSync as () => NoticeItem[] | null,
    cachePath: "main/notice.json",
  });

  // 디버깅: noticeData의 실제 타입 확인
  console.log('🔍 Notice Debug:', {
    noticeData,
    type: typeof noticeData,
    isArray: Array.isArray(noticeData),
    keys: noticeData ? Object.keys(noticeData) : null
  });

  // noticeData는 이미 NoticeItem[] 타입
  const notices = Array.isArray(noticeData) ? noticeData : [];

  const handleNoticeClick = (notice: NoticeItem) => {
    setSelectedNotice(notice);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNotice(null);
  };

  return (
    <div className="bg-transparent rounded-lg text-white mb-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="md:w-[10px] w-[5px] md:h-[40px] h-[24px] bg-primary-100 md:rounded-l-md rounded-l-[4px]"></div>
        <h2 className="text-xl md:text-2xl font-medium text-primary-100">
          단빵숲 공지
        </h2>
      </div>

      {/* 공지 리스트 */}
      <div className="space-y-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-amber-300 text-sm">로딩 중...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-red-400 text-sm">
              공지를 불러올 수 없습니다.
            </div>
          </div>
        ) : notices.length === 0 ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-gray-400 text-sm">공지가 없습니다.</div>
          </div>
        ) : (
          notices.map((notice: NoticeItem) => (
            <div
              key={notice.id}
              onClick={() => handleNoticeClick(notice)}
              className="flex items-center gap-2 rounded-md bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
            >
              <div className="w-[5px] md:h-[40px] h-[24px] bg-amber-400 md:rounded-l-md rounded-l-[4px]"></div>
              <span className="text-amber-300 text-xs md:text-sm font-sansLight font-medium md:font-sansLight whitespace-nowrap mr-2">
                {notice.date?.replaceAll("-", ".")}
              </span>
              <p className="text-primary-100 text-xs md:text-sm font-sansLight leading-relaxed flex-1 overflow-x-auto whitespace-nowrap scrollbar-hide">
                {notice.title}
              </p>
            </div>
          ))
        )}
      </div>
      {/* 모달 */}
      <ModalLayout
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        className="!max-w-[800px] md:!max-w-[800px]"
      >
        {selectedNotice && (
          <div className="">
            {/* 모달 헤더 - 제목 */}
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-xl md:text-2xl font-semibold text-primary-100">
                {selectedNotice?.title || ""}
              </h2>
            </div>

            {/* 공지 내용 */}
            <div className="space-y-4">
              {/* 내용 박스 */}
              <div className="rounded-[15px] bg-primary-450 p-[10px] relative min_h-[200px]">
                <div
                  className="text-primary-100 text-base font-sansMedium leading-[20px] mb-8"
                  dangerouslySetInnerHTML={{
                    __html: (selectedNotice?.content || "").replace(
                      /\n/g,
                      "<br />"
                    ),
                  }}
                />
                {/* 날짜 - 오른쪽 하단 */}
                <div className="absolute bottom-[15px] right-[20px] text-primary-300 text-base font-sansMedium">
                  {selectedNotice.date?.replaceAll("-", ".")}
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
