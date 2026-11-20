import React from "react";
import type { Metadata } from "next";
import IdentityFilterPanel from "@/components/dictionary/identity/IdentityFilterPanel";
import FilterModal from "@/components/dictionary/FilterModal";
import IdentityThumnailList from "@/components/dictionary/identity/IdentityThumnailList";

export const metadata: Metadata = {
  title: "인격 도감 - 단빵숲",
  description: "림버스 컴퍼니 전체 인격 도감. 시즌 · 등급 · 키워드 · 소속별 필터링 지원.",
  alternates: { canonical: "/identity" },
  openGraph: {
    title: "인격 도감 - 단빵숲",
    description: "림버스 컴퍼니 전체 인격 도감. 시즌 · 등급 · 키워드 · 소속별 필터링 지원.",
    url: "/identity",
    type: "website",
  },
};

export default function IdentityPage() {
  return (
    <div className="font-sans text-primary-100 font-bold mt-4">
      {/* 시안 타이틀 — Pretendard Regular, 넓은 자간 (PC 전용). 시안 원본은 오타(INDENTTY)라 IDENTITY로 작성 */}
      <h1 className="hidden lg:block mb-12 font-pretendard-regular text-[100px] leading-none tracking-[0.15em] text-primary-200">
        IDENTITY
      </h1>
      <div className="flex">
        <div className="w-[200px] min-w-[200px] hidden lg:block">
          <IdentityFilterPanel />
        </div>
        <FilterModal />
        <div className="flex-auto lg:pl-12">
          <IdentityThumnailList />
        </div>
      </div>
    </div>
  );
}
