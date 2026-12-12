import React from "react";
import type { Metadata } from "next";
import EgoFilterPanel from "@/components/dictionary/ego/EgoFilterPanel";
import DictionaryTitle from "@/components/dictionary/DictionaryTitle";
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
    <div data-dictionary-page className="font-sans text-primary-100 font-bold mt-4">
      <DictionaryTitle>E.G.O</DictionaryTitle>
      <div className="flex">
        <div className="w-[200px] min-w-[200px] hidden lg:block">
          <EgoFilterPanel />
        </div>
        <div className="flex-auto lg:pl-12">
          <EgoThumnailList />
        </div>
      </div>
    </div>
  );
}
