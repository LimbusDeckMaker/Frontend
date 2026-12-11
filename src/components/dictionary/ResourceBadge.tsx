"use client";

import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";

interface ResourceBadgeProps {
  /** 자원 이름 (예: "오만") */
  name: string;
  /** 아이콘 경로 — 기본은 자원 아이콘, 키워드 아이콘 등 다른 아이콘도 같은 배지 모양으로 쓸 때 지정 */
  src?: string;
  /** 크기·위치 지정 (예: "absolute left-[8.7%] top-[5.1%] w-[13.4%]") */
  className?: string;
}

/** 카드 위에 얹는 자원(또는 키워드) 아이콘 — 뒤에 블러 처리된 검정 원 + 얇은 그림자 (시안 27px) */
const ResourceBadge = ({ name, src, className = "" }: ResourceBadgeProps) => {
  const getEngName = useGetEngName();

  return (
    <div className={`aspect-square ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 rounded-full bg-black opacity-70 blur-[5px]"
      />
      <Image
        src={src ?? `/assets/resource/${getEngName(name)}.webp`}
        alt={name}
        width={27}
        height={27}
        unoptimized
        className="relative h-full w-full object-contain drop-shadow-[0_1px_0.5px_rgba(0,0,0,0.25)]"
        loading="lazy"
      />
    </div>
  );
};

export default ResourceBadge;
