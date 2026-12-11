import React from "react";
import type { Metadata } from "next";
import PassiveFilterPanel from "@/components/dictionary/passive/PassiveFilterPanel";
import DictionaryTitle from "@/components/dictionary/DictionaryTitle";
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

export default function PassivePage() {
  return (
    <div data-dictionary-page className="font-sans text-primary-100 font-bold mt-4">
      <DictionaryTitle>SUPPORT PASSIVE</DictionaryTitle>
      <div className="flex">
        <div className="w-[200px] min-w-[200px] hidden lg:block">
          <PassiveFilterPanel />
        </div>
        <div className="flex-auto min-w-0 lg:pl-12">
          <PassiveThumnailList />
        </div>
      </div>
    </div>
  );
}
