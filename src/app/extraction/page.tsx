import type { Metadata } from "next";
import { ExtractionScreen } from "@/components/extraction/ExtractionScreen";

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
      <ExtractionScreen />
    </div>
  );
}
