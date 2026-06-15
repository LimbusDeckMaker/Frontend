import type { Metadata } from "next";
import DeckMaking from "@/components/deck/DeckMaking";

export const metadata: Metadata = {
  title: "내 인격 분류 - 단빵숲",
  description: "보유 인격을 분류하고 덱을 구성하세요.",
  alternates: { canonical: "/deck" },
  openGraph: {
    title: "내 인격 분류 - 단빵숲",
    description: "보유 인격을 분류하고 덱을 구성하세요.",
    url: "/deck",
    type: "website",
  },
};

export default function DeckListPage() {
  return (
    <div>
      <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sansBold">
        내 인격 분류
      </h1>

      <DeckMaking />
    </div>
  );
}
