import Image from "next/image";
import type { StarterBuffDto } from "@/api/deckBuildingApi";
import type { BlessingState } from "@/interfaces/building2";
import { blessingStateWeight } from "@/utils/building2";

export default function BlessingSection({
  starterBuffs,
  levels,
  isShowingDetails,
  starTotal,
  onToggleDetails,
  onSetLevel,
  onSetAll,
}: {
  starterBuffs: StarterBuffDto[];
  levels: BlessingState[];
  isShowingDetails: boolean;
  starTotal: number;
  onToggleDetails: () => void;
  onSetLevel: (index: number, state: BlessingState) => void;
  onSetAll: (state: BlessingState) => void;
}) {
  return (
    <section className="ml-[16px] mt-[49px] h-[253px] w-[1231px]">
      <div className="flex h-[54px] items-center">
        <h2 className="text-right text-pc-headline font-bold leading-[54px] text-primary-300">
          별의 가호
        </h2>
        <span className="ml-[10px] flex items-center gap-[5px] text-3xl font-normal leading-[38px] text-primary-100">
          <Image
            src="/assets/building/star.png"
            alt="별빛"
            width={32}
            height={32}
          />
          {starTotal}
        </span>
        <div className="mx-[24px] h-px flex-1 bg-primary-300" />
        <button
          type="button"
          onClick={onToggleDetails}
          className="flex items-center gap-[9px] text-pc-body font-normal text-primary-200"
        >
          <span className="relative flex size-5 items-center justify-center rounded-full bg-primary-200">
            <span
              className={`text-sm font-bold leading-none text-primary-450 ${
                isShowingDetails ? "opacity-100" : "opacity-0"
              }`}
            >
              ✓
            </span>
          </span>
          가호 설명
        </button>
      </div>
      <div className="mt-[24px] grid w-full grid-cols-[1083px_131px] gap-[16px]">
        <div className="grid grid-cols-5 gap-x-[7px] gap-y-[12px]">
          {starterBuffs.map((buff, index) => (
            <BlessingCard
              key={buff.id}
              buff={buff}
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
  buff,
  level,
  isShowingDetails,
  onSelect,
  onPlus,
  onDouble,
}: {
  buff: StarterBuffDto;
  level: BlessingState;
  isShowingDetails: boolean;
  onSelect: () => void;
  onPlus: () => void;
  onDouble: () => void;
}) {
  const isReversed = level === "selected";
  const isExpanded = isShowingDetails;
  const cost = Number(buff.cost);
  const visibleCost = cost * Math.max(1, blessingStateWeight(level));
  const displayName = buff.name.replace(/^별의 가호 - /, "");

  return (
    <article
      className={`relative overflow-hidden rounded-[1px] ${
        isReversed ? "bg-primary-300" : "bg-primary-500"
      } ${isExpanded ? "min-h-56 pb-[18px]" : "h-[78px]"}`}
    >
      <button
        type="button"
        aria-label={`${displayName} 선택`}
        onClick={onSelect}
        className="absolute inset-0 z-0"
      />
      <div
        className={`pointer-events-none absolute right-0 top-[-9px] w-[70px] text-right text-pc-emphasis font-bold leading-[66px] opacity-10 ${
          isReversed ? "text-primary-450" : "text-primary-100"
        }`}
      >
        {visibleCost}
      </div>
      <div
        className={`pointer-events-none absolute left-[13px] top-[9px] text-2xl font-bold leading-[29px] ${
          isReversed ? "text-primary-450" : "text-primary-100"
        }`}
      >
        {displayName}
      </div>
      <div className="absolute left-[12px] top-[46px] z-10 grid h-[22px] w-[188px] grid-cols-2 gap-[10px]">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onPlus();
          }}
          className={`rounded-[1px] pb-px text-2xl font-bold leading-5 ${
            level === "plus"
              ? "bg-primary-300 text-primary-100"
              : "bg-primary-400 text-primary-200"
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
              ? "bg-primary-300 text-primary-100"
              : "bg-primary-400 text-primary-200"
          }`}
        >
          ++
        </button>
      </div>
      {isExpanded && buff.starterBuffEffectDtoList.length > 0 && (
        <ul className="relative z-10 mt-[99px] w-[184px] list-disc space-y-[4px] pl-[32px] pr-[10px] text-base font-bold leading-[21px] text-primary-100">
          {buff.starterBuffEffectDtoList.map((effect) => (
            <li key={effect.id}>
              <span>{effect.description}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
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
      className="rounded-[1px] px-[10px] text-center text-pc-body font-normal leading-[23px] text-primary-200 shadow-[inset_0_0_0_1px_theme(colors.primary.200)] hover:bg-primary-200 hover:text-primary-450"
    >
      {children}
    </button>
  );
}
