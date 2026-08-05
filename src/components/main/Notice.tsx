"use client";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getNotice } from "@/api/mainApi";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import type { Notice as NoticeItem } from "@/interfaces/main";
import ModalLayout from "../../ui/ModalLayout";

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
    <div className="mb-4 rounded-lg bg-transparent text-white">
      {/* 헤더 */}
      <div className="mb-4 flex items-center gap-2">
        <div className="h-[24px] w-[5px] rounded-l-[4px] bg-primary-100 md:h-[40px] md:w-[10px] md:rounded-l-md"></div>
        <h2 className="text-xl font-medium text-primary-100 md:text-2xl">
          단빵숲 공지
        </h2>
      </div>

      {/* 공지 리스트 */}
      <div className="space-y-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-sm text-amber-300">로딩 중...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-sm text-red-400">
              공지를 불러올 수 없습니다.
            </div>
          </div>
        ) : notices.length === 0 ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-sm text-gray-400">공지가 없습니다.</div>
          </div>
        ) : (
          notices.slice(0, 2).map((notice: NoticeItem, idx: number) => (
            <div
              key={`${notice.id}-${idx}`}
              onClick={() => handleNoticeClick(notice)}
              className="flex cursor-pointer items-center gap-2 rounded-md bg-black/10 transition-colors hover:bg-black/20"
            >
              <div className="h-[24px] w-[5px] rounded-l-[4px] bg-amber-400 md:h-[40px] md:rounded-l-md"></div>
              <span className="mr-2 whitespace-nowrap font-sansLight text-xs font-medium text-amber-300 md:font-sansLight md:text-sm">
                {notice.date?.replaceAll("-", ".")}
              </span>
              <p className="scrollbar-hide flex-1 overflow-x-auto whitespace-nowrap font-sansLight text-xs leading-relaxed text-primary-100 md:text-sm">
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
