import React from "react";
import type { Metadata } from "next";
import IdentityFilterPanel from "@/components/dictionary/identity/IdentityFilterPanel";
import DictionaryTitle from "@/components/dictionary/DictionaryTitle";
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
    <div data-dictionary-page className="font-sans text-primary-100 font-bold mt-4">
      {/* 시안 원본은 오타(INDENTTY)라 IDENTITY로 작성 */}
      <DictionaryTitle>IDENTITY</DictionaryTitle>
      <div className="flex">
        <div className="w-[200px] min-w-[200px] hidden lg:block">
          <IdentityFilterPanel />
        </div>
        <div className="flex-auto lg:pl-12">
          <IdentityThumnailList />
        </div>
      </div>
    </div>
  );
}
