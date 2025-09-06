import TierTable from "@/components/tier/TierTable";

const TierListPage = () => {
  return (
    <div className="p-4">
      <div>
        <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sans">
          리세마라 티어표
        </h1>
        <div className="mt-1 text-primary-200 font-sans text-xs md:text-sm">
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
