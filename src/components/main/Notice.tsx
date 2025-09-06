"use client";
import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getNews } from "../../api/mainApi";
// import ApplyForm from "./ApplyForm";

interface NoticeItem {
  title: string;
  url: string;
  date: string;
  image: string;
}

const Notice = () => {
  const {
    data: notices = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["news"],
    queryFn: getNews,
  });

  //   const noticeLink = "notice";

  return (
    <div className="bg-transparent rounded-lg text-white mb-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-[10px] h-[40px] bg-primary-100 rounded-l-md"></div>
        <h2 className="text-2xl md:text-2xl font-bold text-primary-100">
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
            <Link
              href={notice.url}
              key={index}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
            >
              <div className="w-[5px] h-[40px] bg-amber-400 rounded-l-md"></div>
              <span className="text-amber-300 text-sm font-medium whitespace-nowrap">
                {notice.date}
              </span>
              <p className="text-primary-100 text-sm md:text-base leading-relaxed flex-1 truncate">
                {notice.title}
              </p>
            </Link>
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
    </div>
  );
};

export default Notice;
