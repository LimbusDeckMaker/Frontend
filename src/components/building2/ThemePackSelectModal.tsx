import Image from "next/image";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPackDetail } from "@/api/deckBuildingApi";
import type { PackDto } from "@/api/deckBuildingApi";
import { GIFT_ICON } from "./constants";

export default function ThemePackSelectModal({
  floorIndex,
  packs,
  selectedPack,
  onClose,
  onSelect,
}: {
  floorIndex: number;
  packs: PackDto[];
  selectedPack: PackDto | null;
  onClose: () => void;
  onSelect: (pack: PackDto) => void;
}) {
  void floorIndex;

  const selectedIndex = selectedPack
    ? Math.max(
        0,
        packs.findIndex((pack) => pack.id === selectedPack.id)
      )
    : 0;
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPacks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return packs
      .map((pack, index) => ({ pack, index }))
      .filter(({ pack }) => {
        if (!normalizedQuery) return true;
        return (
          pack.name.toLowerCase().includes(normalizedQuery) ||
          pack.nameEn.toLowerCase().includes(normalizedQuery) ||
          pack.keyword.some((keyword) =>
            keyword.toLowerCase().includes(normalizedQuery)
          )
        );
      });
  }, [packs, searchQuery]);

  const activePack = packs[activeIndex] ?? filteredPacks[0]?.pack;
  const { data: activePackDetail } = useQuery({
    queryKey: ["packDetail", activePack?.id],
    queryFn: () => getPackDetail(activePack!.id),
    enabled: !!activePack,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-400/40 px-12"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      onWheel={(event) => event.stopPropagation()}
    >
      <div
        className="h-[737px] w-[1112px] bg-primary-500 px-[22px] pb-[55px] pt-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="테마팩 선택 닫기"
            className="text-pc-deck-text font-bold leading-none text-primary-200"
          >
            X
          </button>
        </div>

        <div className="mt-[17px] flex items-start gap-7">
          <div className="w-[903px]">
            <label className="flex h-[45px] items-center rounded-sm bg-primary-400 pl-5 pr-4">
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                placeholder="키워드 또는 검색어를 입력해 주세요. 채팅은 p100"
                className="min-w-0 flex-1 bg-transparent text-pc-deck-text leading-[45px] text-primary-100 outline-none placeholder:text-primary-200"
              />
              <Search
                aria-hidden="true"
                className="size-7 shrink-0 text-primary-200"
                strokeWidth={2}
              />
            </label>

            <div className="scrollbar-primary mt-5 h-[560px] overflow-y-auto pr-1">
              <div className="grid grid-cols-5 gap-x-5 gap-y-5 pb-5">
                {filteredPacks.map(({ pack, index }) => (
                  <PackSelectCard
                    key={pack.id}
                    pack={pack}
                    order={index + 1}
                    isActive={index === activeIndex}
                    isSelected={selectedPack?.id === pack.id}
                    onFocus={() => setActiveIndex(index)}
                    onSelect={() => onSelect(pack)}
                  />
                ))}
              </div>
              {filteredPacks.length === 0 && (
                <div className="flex h-64 items-center justify-center text-pc-body text-primary-300">
                  검색 결과가 없습니다.
                </div>
              )}
            </div>
          </div>

          <aside className="h-[687px] w-[94px] shrink-0 rounded-sm bg-primary-400">
            <h2 className="mt-3 text-center text-pc-deck-text font-bold leading-7 text-primary-200">
              테마 에깊
            </h2>
            <div className="mt-4 flex flex-col items-center gap-3">
              {(activePackDetail?.egoGiftList ?? [])
                .slice(0, 7)
                .map((gift) => (
                  <ThemeGiftIcon
                    key={gift.id}
                    image={gift.image}
                    name={gift.name}
                  />
                ))}
              {!activePackDetail?.egoGiftList?.length &&
                Array.from({ length: 3 }).map((_, index) => (
                  <ThemeGiftIcon key={index} image="" name="" />
                ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function PackSelectCard({
  pack,
  order,
  isActive,
  isSelected,
  onFocus,
  onSelect,
}: {
  pack: PackDto;
  order: number;
  isActive: boolean;
  isSelected: boolean;
  onFocus: () => void;
  onSelect: () => void;
}) {
  const floorLimitLabel = formatFloorLimit(pack.depth);
  const difficultyLabel = order % 7 === 0 ? "HARD" : order % 5 === 0 ? "EX" : "";

  return (
    <button
      type="button"
      onMouseEnter={onFocus}
      onFocus={onFocus}
      onClick={onSelect}
      className={`group relative h-[244px] w-[134px] overflow-hidden bg-primary-450 text-left ${
        isActive ? "shadow-primary-ring" : ""
      }`}
      aria-label={`${pack.name} 선택`}
    >
      {pack.image && (
        <Image
          src={pack.image}
          alt={pack.name}
          fill
          sizes="134px"
          className={`object-cover transition-opacity group-hover:opacity-85 ${
            isSelected ? "opacity-45 grayscale" : ""
          }`}
        />
      )}

      {isSelected && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 text-center font-bold">
          <span className="text-pc-select-index leading-none text-resource-red">
            {order}
          </span>
          <span className="text-pc-deck-text leading-[25px] text-primary-100">
            SELECT
          </span>
        </div>
      )}

      {difficultyLabel && !isSelected && (
        <span
          className={`text-shadow-primary absolute left-2 top-3.5 z-20 text-pc-body font-bold leading-[23px] ${
            difficultyLabel === "EX"
              ? "text-resource-red"
              : "text-resource-orange"
          }`}
        >
          {difficultyLabel}
        </span>
      )}

      {floorLimitLabel && (
        <span className="absolute bottom-2.5 left-1/2 z-20 h-6 w-[119px] -translate-x-1/2 rounded-full bg-primary-100 text-center text-pc-body font-bold leading-6 text-primary-500 shadow-pack-guide">
          {floorLimitLabel}
        </span>
      )}
    </button>
  );
}

function formatFloorLimit(depth: unknown) {
  const floors = normalizeFloors(depth);
  if (!floors.length) return "";
  if (floors.length === 1) return `${floors[0]}F`;

  const isConsecutive = floors.every(
    (floor, index) => index === 0 || floor === floors[index - 1] + 1
  );

  if (isConsecutive) {
    return `${floors[0]}~${floors[floors.length - 1]}F`;
  }

  return `${floors.join(", ")}F`;
}

function normalizeFloors(depth: unknown) {
  if (depth === null || depth === undefined) return [];

  const values = Array.isArray(depth) ? depth : [depth];

  return [
    ...new Set(
      values.flatMap((value) => {
        if (typeof value === "number") return [value];
        if (typeof value === "string") {
          return value.match(/\d+/g)?.map(Number) ?? [];
        }
        return [];
      })
    ),
  ]
    .filter(isValidFloor)
    .sort((a, b) => a - b);
}

function isValidFloor(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0;
}

function ThemeGiftIcon({ image, name }: { image: string; name: string }) {
  return (
    <div className="relative size-[70px] rounded-[1px] bg-primary-450 shadow-gift-frame">
      <Image
        src={image || GIFT_ICON}
        alt={name}
        fill
        sizes="70px"
        className={`rounded-[1px] object-contain p-2 ${
          image ? "" : "opacity-35 grayscale"
        }`}
      />
      <span className="absolute left-0 -top-px z-10 text-2xl font-bold leading-none text-primary-100">
        IV
      </span>
    </div>
  );
}
