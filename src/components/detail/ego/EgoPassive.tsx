import KeywordHighlightedFiltered from "@/components/detail/KeywordHighlightedFiltered";

interface Props {
  Egodata: Passives;
  keywords: string[];
}

interface Passives {
  name: string;
  content: string;
}

const EgoPassive = ({ Egodata, keywords }: Props) => {
  // 패시브는 4동기화 변화가 없음
  // const syschroNum = synchroOption.synchronization;

  return (
    <div className="p-3 bg-primary-500 rounded-md mb-2">
      <div className="xl:flex xl:gap-3 items-center pb-6 ">
        <div
          className={`text-xl font-bold pr-4 lg:p-0 pb-4 border-b-4 border-primary-200`}
        >
          <span>{Egodata.name}</span>
        </div>
      </div>
      <KeywordHighlightedFiltered text={Egodata.content} keywords={keywords} />
    </div>
  );
};

export default EgoPassive;
