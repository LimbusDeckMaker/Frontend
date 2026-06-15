import React from "react";
import type { Metadata } from "next";
import FilterHeader from "@/components/dictionary/FilterHeader";
import EgoFilter from "@/components/dictionary/ego/EgoFilter";
import FilterModal from "@/components/dictionary/FilterModal";
import EgoThumnailList from "@/components/dictionary/ego/EgoThumnailList";

export const metadata: Metadata = {
  title: "E.G.O 도감 - 단빵숲",
  description: "림버스 컴퍼니 전체 E.G.O 도감. 시즌 · 등급 · 자원 · 죄악별 필터링.",
  alternates: { canonical: "/ego" },
  openGraph: {
    title: "E.G.O 도감 - 단빵숲",
    description: "림버스 컴퍼니 전체 E.G.O 도감. 시즌 · 등급 · 자원 · 죄악별 필터링.",
    url: "/ego",
    type: "website",
  },
};

export default function EgoPage() {
  return (
    <div className="flex font-sans text-primary-100 font-bold mt-4">
      <div className="w-[300px] min-w-[300px] hidden lg:block mt-2">
        <FilterHeader />
        <EgoFilter />
      </div>
      <FilterModal />
      <div className="flex-auto md:pl-10">
        <EgoThumnailList />
      </div>
    </div>
  );
}
