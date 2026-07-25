import Image from "next/image";
import {
  BLESSING_SOURCE,
  blessingStateWeight,
  type BlessingState,
} from "./constants";

export default function BlessingSection({
  levels,
  isShowingDetails,
  starTotal,
  onToggleDetails,
  onSetLevel,
  onSetAll,
}: {
  levels: BlessingState[];
  isShowingDetails: boolean;
  starTotal: number;
  onToggleDetails: () => void;
  onSetLevel: (index: number, state: BlessingState) => void;
  onSetAll: (state: BlessingState) => void;
}) {
  return (
    <section className="mt-[49px]">
      <div className="flex h-14 items-center">
        <h2 className="text-right text-5xl font-bold leading-[54px] text-[#6d421a]">
          별의 가호
        </h2>
        <span className="ml-[18px] flex items-center gap-[5px] text-3xl font-normal leading-[38px] text-[#ffd7ac]">
          <Image
            src="/assets/building/star.png"
            alt="별빛"
            width={32}
            height={32}
          />
          {starTotal}
        </span>
        <div className="mx-[24px] h-px flex-1 bg-[#6d421a]" />
        <button
          type="button"
          onClick={onToggleDetails}
          className="flex items-center gap-[9px] text-lg font-normal text-[#996633]"
        >
          <span className="relative flex size-5 items-center justify-center rounded-full bg-[#996633]">
            <span
              className={`text-[14px] font-bold leading-none text-[#170c0a] ${isShowingDetails ? "opacity-100" : "opacity-0"}`}
            >
              ✓
            </span>
          </span>
          가호 설명
        </button>
      </div>
      <div className="mt-[24px] grid w-full grid-cols-[1fr_131px] gap-[16px]">
        <div className="grid grid-cols-5 gap-x-[7px] gap-y-[12px]">
          {BLESSING_SOURCE.map((blessing, index) => (
            <BlessingCard
              key={`${blessing.name}-${index}`}
              blessing={blessing}
              level={levels[index]}
              isShowingDetails={isShowingDetails}
              onSelect={() =>
                onSetLevel(
                  index,
                  levels[index] === "inactive" ? "selected" : "inactive"
                )
              }
              onPlus={() => onSetLevel(index, "plus")}
              onDouble={() => onSetLevel(index, "double")}
            />
          ))}
        </div>
        <div className="grid h-[168px] grid-rows-[78px_33px_33px] gap-y-[12px]">
          <BlessingActionButton onClick={() => onSetAll("selected")}>
            전체 선택
          </BlessingActionButton>
          <BlessingActionButton onClick={() => onSetAll("plus")}>
            모든 가호+
          </BlessingActionButton>
          <BlessingActionButton onClick={() => onSetAll("double")}>
            모든 가호++
          </BlessingActionButton>
        </div>
      </div>
    </section>
  );
}

function BlessingCard({
  blessing,
  level,
  isShowingDetails,
  onSelect,
  onPlus,
  onDouble,
}: {
  blessing: (typeof BLESSING_SOURCE)[number];
  level: BlessingState;
  isShowingDetails: boolean;
  onSelect: () => void;
  onPlus: () => void;
  onDouble: () => void;
}) {
  const isReversed = level === "selected";
  const isExpanded = isShowingDetails;
  const visibleCost = blessing.cost * Math.max(1, blessingStateWeight(level));
  return (
    <article
      className={`relative overflow-hidden rounded-[1px] ${
        isReversed ? "bg-[#6d421a]" : "bg-[#170c0a]"
      } ${isExpanded ? "min-h-56 pb-[18px]" : "h-[78px]"}`}
    >
      <button
        type="button"
        aria-label={`${blessing.name} 선택`}
        onClick={onSelect}
        className="absolute inset-0 z-0"
      />
      <div
        className={`pointer-events-none absolute right-0 top-[-9px] w-[96px] text-right text-[55px] font-bold leading-[66px] opacity-10 ${
          isReversed ? "text-[#170c0a]" : "text-[#ffd7ac]"
        }`}
      >
        {visibleCost}
      </div>
      <div
        className={`pointer-events-none absolute left-[13px] top-[9px] text-2xl font-bold leading-[29px] ${
          isReversed ? "text-[#170c0a]" : "text-[#ffd7ac]"
        }`}
      >
        {blessing.name}
      </div>
      <div className="absolute left-[12px] top-[46px] z-10 grid h-5 w-[calc(100%-24px)] grid-cols-2 gap-[10px]">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onPlus();
          }}
          className={`rounded-[1px] pb-px text-2xl font-bold leading-5 ${
            level === "plus"
              ? "bg-[#6d421a] text-[#ffd7ac]"
              : "bg-[#3a2716] text-[#996633]"
          }`}
        >
          +
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDouble();
          }}
          className={`rounded-[1px] pb-px text-2xl font-bold leading-5 ${
            level === "double"
              ? "bg-[#6d421a] text-[#ffd7ac]"
              : "bg-[#3a2716] text-[#996633]"
          }`}
        >
          ++
        </button>
      </div>
      {isExpanded && (
        <ul className="relative z-10 mt-[99px] w-[184px] list-disc space-y-[4px] pl-[32px] pr-[10px] text-base font-bold leading-[21px] text-[#ffd7ac]">
          {blessing.effects.map((effect) => (
            <li key={effect}>
              <FormattedBlessingEffect text={effect} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function FormattedBlessingEffect({ text }: { text: string }) {
  const keywords = [
    "코스트",
    "테마팩",
    "상점 기프트",
    "상점 일반 새로고침",
    "기프트 판매 비용",
    "합 위력 증가",
    "피해량 증가",
    "보호",
    "속도 최댓값",
    "강화 상점",
    "E.G.O 기프트",
  ];
  const pattern = new RegExp(
    `(${keywords.map(escapeRegExp).join("|")})`,
    "g"
  );

  return (
    <>
      {text.split(pattern).map((part, index) =>
        keywords.includes(part) ? (
          <span key={`${part}-${index}`} className="text-[#996633]">
            {part}
          </span>
        ) : (
          <span key={`${part}-${index}`} className="text-[#ffd7ac]">
            {part}
          </span>
        )
      )}
    </>
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function BlessingActionButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[1px] px-[10px] text-center text-lg font-normal leading-[23px] text-[#996633] shadow-[inset_0_0_0_1px_#996633] hover:bg-[#996633] hover:text-[#170c0a]"
    >
      {children}
    </button>
  );
}
