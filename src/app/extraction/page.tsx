import type { Metadata } from "next";
import { ExtractionStage } from "@/components/extraction/ExtractionStage";

export const metadata: Metadata = {
  title: "빵칭코 - 단빵숲",
  description: "추출팩을 클릭하여 추출창으로 이동하세요.",
  alternates: { canonical: "/extraction" },
  openGraph: {
    title: "빵칭코 - 단빵숲",
    description: "추출팩을 클릭하여 추출창으로 이동하세요.",
    url: "/extraction",
    type: "website",
  },
};

export default function ExtractionPage() {
  return (
    <div className="mt-4">
      <div className="mb-4">
        <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sansBold">
          빵칭코
        </h1>
        <div className="text-primary-200 font-sans text-xs md:text-sm">
          <p>※추출팩 클릭 시 추출창으로 이동합니다.</p>
          <p>※우측 슬라이드 또는 좌우의 추출팩을 클릭하여 이동할 수 있습니다.</p>
        </div>
      </div>

      <ExtractionStage />
    </div>
  );
}
