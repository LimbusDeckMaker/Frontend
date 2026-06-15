import React from "react";
import type { Metadata } from "next";
import FilterHeader from "@/components/dictionary/FilterHeader";
import IdentityFilter from "@/components/dictionary/identity/IdentityFilter";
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
    <div className="flex font-sans text-primary-100 font-bold mt-4">
      <div className="w-[300px] min-w-[300px] hidden lg:block mt-2">
        <FilterHeader />
        <IdentityFilter />
      </div>
      <FilterModal />
      <div className="flex-auto md:pl-10">
        <IdentityThumnailList />
      </div>
    </div>
  );
}
