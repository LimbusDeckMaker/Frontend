import React from "react";
import type { Metadata } from "next";
import FilterHeader from "@/components/dictionary/FilterHeader";
import PassiveFilter from "@/components/dictionary/passive/PassiveFilter";
import FilterModal from "@/components/dictionary/FilterModal";
import PassiveThumnailList from "@/components/dictionary/passive/PassiveThumnailList";

export const metadata: Metadata = {
  title: "패시브 도감 - 단빵숲",
  description: "림버스 컴퍼니 인격 패시브 통합 도감. 키워드 · 조건별 검색.",
  alternates: { canonical: "/passive" },
  openGraph: {
    title: "패시브 도감 - 단빵숲",
    description: "림버스 컴퍼니 인격 패시브 통합 도감. 키워드 · 조건별 검색.",
    url: "/passive",
    type: "website",
  },
};

export default function IdentityPage() {
  return (
    <div className="flex font-sans text-primary-100 font-bold mt-4">
      <div className="w-[300px] min-w-[300px] hidden lg:block mt-2">
        <FilterHeader />
        <PassiveFilter />
      </div>
      <FilterModal />
      <div className="flex-auto md:pl-10">
        <PassiveThumnailList />
      </div>
    </div>
  );
}
