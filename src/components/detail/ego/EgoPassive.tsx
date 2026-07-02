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
  return (
    <div className="flex flex-col gap-2 px-2">
      <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-primary-400 to-primary-450 px-4 py-4 font-pretendard-regular sm:px-5">
        <div className="relative z-[1] flex flex-wrap items-center gap-x-2 gap-y-2 pb-2 lg:pb-4">
          <span className="inline-flex flex-wrap items-baseline gap-x-2">
            <span className="font-sansBold text-[20px] text-primary-100">Passive</span>
            <span className="font-sans text-[20px] font-medium">{Egodata.name}</span>
          </span>
        </div>
        <div className="relative z-[1] text-sm sm:text-base">
          <KeywordHighlightedFiltered text={Egodata.content} keywords={keywords} />
        </div>
      </div>
    </div>
  );
};

export default EgoPassive;
