import Image from "next/image";
import type { KeyboardEvent } from "react";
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
  const hasBlessings = starterBuffs.length > 0;
  const isAllSelected =
    hasBlessings && levels.every((level) => level === "selected");
  const isAllPlus = hasBlessings && levels.every((level) => level === "plus");
  const isAllDouble =
    hasBlessings && levels.every((level) => level === "double");

  return (
    <section className="ml-[16px] mt-[49px] w-[1231px]">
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
        <div className="grid grid-cols-5 gap-x-[7px] gap-y-[9px]">
          {starterBuffs.map((buff, index) => (
            <BlessingCard
              key={buff.id}
              buff={buff}
              level={levels[index]}
              isShowingDetails={isShowingDetails}
              onSelect={() => onSetLevel(index, "selected")}
              onPlus={() => onSetLevel(index, "plus")}
              onDouble={() => onSetLevel(index, "double")}
            />
          ))}
        </div>
        {isShowingDetails ? (
          <div className="flex h-[14.125rem] flex-col">
            <BlessingActionButton
              onClick={() => onSetAll("selected")}
              isActive={isAllSelected}
              className="h-20 w-full"
            >
              전체 선택
            </BlessingActionButton>
            <BlessingActionButton
              onClick={() => onSetAll("plus")}
              isActive={isAllPlus}
              className="mt-[1.6875rem] h-[3.4375rem] w-full"
            >
              모든 가호+
            </BlessingActionButton>
            <BlessingActionButton
              onClick={() => onSetAll("double")}
              isActive={isAllDouble}
              className="mt-[0.5625rem] h-[3.4375rem] w-full"
            >
              모든 가호++
            </BlessingActionButton>
          </div>
        ) : (
          <div className="flex h-[10.5rem] flex-col">
            <BlessingActionButton
              onClick={() => onSetAll("selected")}
              isActive={isAllSelected}
              className="h-[4.875rem] w-full"
            >
              전체 선택
            </BlessingActionButton>
            <BlessingActionButton
              onClick={() => onSetAll("plus")}
              isActive={isAllPlus}
              className="mt-3 h-[2.0625rem] w-full"
            >
              모든 가호+
            </BlessingActionButton>
            <BlessingActionButton
              onClick={() => onSetAll("double")}
              isActive={isAllDouble}
              className="mt-3 h-[2.0625rem] w-full"
            >
              모든 가호++
            </BlessingActionButton>
          </div>
        )}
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
  const isCardSelected = level === "selected";
  const isExpanded = isShowingDetails;
  const cost = Number(buff.cost);
  const visibleCost = cost * Math.max(1, blessingStateWeight(level));
  const displayName = buff.name.replace(/^별의 가호 - /, "");
  const descriptions = getBlessingDescriptions(buff, level);
  const handleSelectKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    onSelect();
  };

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-[1px] bg-primary-500 ${
        isExpanded ? "h-[14.125rem]" : "h-[4.875rem]"
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`${displayName} 선택`}
        onClick={onSelect}
        onKeyDown={handleSelectKeyDown}
        className="relative h-[4.875rem] shrink-0 cursor-pointer"
      >
        {isCardSelected && (
          <div className="pointer-events-none absolute inset-0 z-0 bg-primary-300" />
        )}
        <div className="pointer-events-none absolute right-0 top-[-0.5625rem] z-20 w-full text-right text-pc-emphasis font-bold leading-[4.125rem] text-primary-100 opacity-30">
          {visibleCost}
        </div>
        <div className="pointer-events-none absolute left-[0.8125rem] top-[0.5625rem] z-20 text-2xl font-bold leading-[1.8125rem] text-primary-100">
          {displayName}
        </div>
        <div className="absolute left-3 top-[2.875rem] z-30 grid h-[1.375rem] w-[11.75rem] grid-cols-2 gap-2.5">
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
      </div>
      {isExpanded && descriptions.length > 0 && (
        <div className="relative z-10 min-h-0 flex-1 px-2.5 pb-3 pt-4">
          <ul className="list-disc space-y-px pl-[1.375rem] text-pc-body font-bold leading-[1.4375rem] text-primary-100 marker:text-primary-100">
            {descriptions.map((description) => (
              <li key={description}>
                <span>{description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

function BlessingActionButton({
  children,
  onClick,
  isActive = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  isActive?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`box-border rounded-[1px] border border-primary-200 px-2.5 text-center text-pc-body font-normal leading-6 ${
        isActive
          ? "bg-primary-300 text-primary-100"
          : "bg-transparent text-primary-200"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function getBlessingDescriptions(buff: StarterBuffDto, level: BlessingState) {
  const effectIndexByLevel: Record<BlessingState, number> = {
    inactive: 0,
    selected: 0,
    plus: 1,
    double: 2,
  };
  const effect = buff.starterBuffEffectDtoList[effectIndexByLevel[level]];
  const description =
    effect?.description ?? buff.starterBuffEffectDtoList[0]?.description;

  if (!description) return [];

  return description
    .split("/")
    .map((descriptionItem) => descriptionItem.trim())
    .filter(Boolean);
}
