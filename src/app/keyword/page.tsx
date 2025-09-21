import KeywordTierTable from "@/components/tier/KeywordTierTable";
import Link from "next/link";

const KeywordTierListPage = () => {
  return (
    <div className="mt-4">
      <div className="mb-4">
        <h1 className="text-xl md:text-2xl font-bold text-primary-100 font-sans">
          키워드별 인격 분류표
        </h1>
        <div className="text-primary-200 font-sans text-xs md:text-sm">
          <p>※키워드를 보유해도 표에 존재하지 않는 인격이 있을 수 있습니다.</p>
          <p>※해당 표는 주력 키워드를 기준으로 분류됩니다.</p>
        </div>
      </div>

      <KeywordTierTable />
    </div>
  );
};

export default KeywordTierListPage;
