import React from "react";
import Link from "next/link";
import ApplyForm from "./ApplyForm";

interface NoticeItem {
  date: string;
  title: string;
  id?: number;
  link?: string;
}

const Notice = () => {
  const notices: NoticeItem[] = [
    {
      date: "2025.7.19",
      title:
        "25만명 접속기념 추출티켓 지급바로 받아가기ㅇㄹㅇㄹㅇㄹㅇㄹㅇㄹㅇㄹㅇㅇㄹ",
      link: "notice/250000",
    },
    {
      date: "2025.7.19",
      title: "25만명 접속기념 추출티켓 지급바로 받아가기",
      link: "notice/250000",
    },
    {
      date: "2025.7.19",
      title: "25만명 접속기념 추출티켓 받아가기",
      link: "notice/250000",
    },
  ];
  const noticeLink = "notice";

  return (
    <div className="bg-transparent rounded-lg text-white mb-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-6 bg-primary-100 rounded-full"></div>
        <h2 className="text-lg md:text-xl font-bold text-primary-100">
          단빵숲 공지
        </h2>
      </div>

      {/* 공지 리스트 */}
      <div className="space-y-1">
        {notices.map((notice, index) => (
          <Link
            href={notice.link || ""}
            key={index}
            className="flex items-start gap-3 p-2 rounded-md bg-black/10 hover:bg-black/20 transition-colors cursor-pointer border-l-2 border-amber-400"
          >
            <span className="text-amber-300 text-sm font-medium whitespace-nowrap">
              {notice.date}
            </span>
            <p className="text-primary-100 text-sm md:text-base leading-relaxed flex-1 truncate">
              {notice.title}
            </p>
          </Link>
        ))}
      </div>

      <div className="space-y-1 mt-8">
        {notices.map((notice, index) => (
          <Link
            href={notice.link || ""}
            key={index}
            className="flex items-start gap-3 rounded-md bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
          >
            <span className="text-primary-100 text-sm font-medium whitespace-nowrap">
              {notice.date}
            </span>
            <p className="text-primary-100 text-sm md:text-base leading-relaxed flex-1 truncate">
              {notice.title}
            </p>
          </Link>
        ))}
      </div>

      {/* 더보기 버튼 */}
      <div className="mt-4 text-left">
        <Link
          href={noticeLink}
          className="text-amber-300 text-sm hover:text-amber-200 transition-colors border-b border-amber-300 hover:border-amber-200"
        >
          더 많은 공지 보기
        </Link>
      </div>
      <ApplyForm />
    </div>
  );
};

export default Notice;
