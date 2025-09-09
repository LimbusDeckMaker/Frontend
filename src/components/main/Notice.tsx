"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getNotice } from "../../api/mainApi";
import ModalLayout from "../../ui/ModalLayout";
// import ApplyForm from "./ApplyForm";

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
    data: notices = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["notice"],
    queryFn: getNotice,
  });

  const handleNoticeClick = (notice: NoticeItem) => {
    setSelectedNotice(notice);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNotice(null);
  };

  //   const noticeLink = "notice";

  return (
    <div className="bg-transparent rounded-lg text-white mb-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="md:w-[10px] w-[5px] md:h-[40px] h-[24px] bg-primary-100 md:rounded-l-md rounded-l-[4px]"></div>
        <h2 className="text-2xl md:text-[35px] font-sansBold font-bold text-primary-100">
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
          notices.map((notice: NoticeItem, index: number) => (
            <div
              key={notice.id}
              onClick={() => handleNoticeClick(notice)}
              className="flex items-center gap-2 rounded-md bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
            >
              <div className="w-[5px] md:h-[40px] h-[24px] bg-amber-400 md:rounded-l-md rounded-l-[4px]"></div>
              <span className="text-amber-300 text-sm md:text-[24px] font-sansLight font-medium md:font-sansLight whitespace-nowrap mr-2">
                {notice.date?.replaceAll("-", ".")}
              </span>
              <p className="text-primary-100 text-sm md:text-[24px] font-sansLight leading-relaxed flex-1 overflow-x-auto whitespace-nowrap scrollbar-hide">
                {notice.title}
              </p>
            </div>
          ))
        )}
      </div>

      {/* 더보기 버튼 */}
      {/* <div className="mt-4 text-left">
        <Link
          href={noticeLink}
          className="text-amber-300 text-sm hover:text-amber-200 transition-colors border-b border-amber-300 hover:border-amber-200"
        >
          더 많은 공지 보기
        </Link>
      </div>
      <ApplyForm /> */}

      {/* 모달 */}
      <ModalLayout isOpen={isModalOpen} onClose={handleCloseModal}>
        {selectedNotice && (
          <div className="text-white p-[14px]">
            {/* 모달 헤더 */}
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-[21px] md:text-[35px] font-sansBold font-bold text-primary-100">
                단빵숲 공지
              </h2>
            </div>

            {/* 공지 내용 */}
            <div className="space-y-4">
              {/* 날짜와 제목 */}
              <div className="flex items-center gap-2 rounded-[15px] bg-black/10 p-[10px]">
                <div className="flex-1 min-h-[200px]">
                  <div className="flex gap-4 items-center mb-[15px]">
                    <div className="text-amber-300 text-lg md:text-[24px] font-sansLight font-medium">
                      {selectedNotice.date?.replaceAll("-", ".")}
                    </div>
                    <h3 className="text-primary-100 text-lg md:text-[24px] font-sans leading-relaxed">
                      {selectedNotice?.title || ""}
                    </h3>
                  </div>
                  <div
                    className="text-primary-100 text-lg md:text-[24px] font-sansLight leading-relaxed p-[10px]"
                    dangerouslySetInnerHTML={{
                      __html: selectedNotice?.content || "",
                    }}
                  />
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
