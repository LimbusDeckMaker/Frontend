import type { Metadata } from "next";
import TierTable from "@/components/tier/TierTable";

export const metadata: Metadata = {
  title: "리세마라 티어표 - 단빵숲",
  description: "신규 관리자 기준 림버스 컴퍼니 인격 리세마라 티어표. 초반 컨텐츠 활용도 중심 분류.",
  alternates: { canonical: "/tier" },
  openGraph: {
    title: "리세마라 티어표 - 단빵숲",
    description: "신규 관리자 기준 림버스 컴퍼니 인격 리세마라 티어표.",
    url: "/tier",
    type: "website",
  },
};

const TierListPage = () => {
  return (
    <div className="mt-4">
      <div className="mb-4">
        <h1 className="text-xl md:text-2xl font-bold text-primary-100 font-sans">
          리세마라 티어표
        </h1>
        <div className="text-primary-200 font-sans text-xs md:text-sm">
          <p>
            ※신규 관리자들의 인격 사용 및 초반 컨텐츠 활용도에 초점을 둔
            티어표입니다.
          </p>
          <p>
            ※같은 티어 내에서는 성능과 상관 없이 수감자 번호대로 나열 했습니다.
          </p>
        </div>
      </div>

      <TierTable />
    </div>
  );
};

export default TierListPage;
