import type { Metadata } from "next";
import DeckBuildingWarp from "@/components/building/DeckBuildingWrap";

export const metadata: Metadata = {
  title: "덱빌딩 - 단빵숲",
  description: "보유 인격으로 덱을 구성하고 시너지를 분석하세요.",
  alternates: { canonical: "/building" },
  openGraph: {
    title: "덱빌딩 - 단빵숲",
    description: "보유 인격으로 덱을 구성하고 시너지를 분석하세요.",
    url: "/building",
    type: "website",
  },
};

export default function DeckBuildingPage() {
  return (
    <div className="w-full font-sans text-primary-100 font-bold mt-4 max-w-[980px] mx-auto">
      <DeckBuildingWarp />
    </div>
  );
}
