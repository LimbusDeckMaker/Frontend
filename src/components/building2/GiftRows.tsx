import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { EgoGiftDto } from "@/api/deckBuildingApi";
import { KEYWORD_ICONS } from "./constants";

export default function GiftRows({
  egoGifts,
  selectedKeywordIndex,
  onSelectKeyword,
  onResetKeyword,
}: {
  egoGifts: EgoGiftDto[];
  selectedKeywordIndex: number | null;
  onSelectKeyword: (index: number) => void;
  onResetKeyword: () => void;
}) {
  const [selectedStartGifts, setSelectedStartGifts] = useState<
    (EgoGiftDto | null)[]
  >(() => Array.from({ length: 6 }, () => null));
  const [selectedBuildGifts, setSelectedBuildGifts] = useState<
    (EgoGiftDto | null)[]
  >(() => Array.from({ length: 10 }, () => null));
  const [editingGiftSlot, setEditingGiftSlot] = useState<{
    group: "start" | "build";
    index: number;
  } | null>(null);

  const setGiftSlot = (gift: EgoGiftDto) => {
    if (!editingGiftSlot) return;
    if (editingGiftSlot.group === "start") {
      setSelectedStartGifts((current) => {
        const next = [...current];
        next[editingGiftSlot.index] = gift;
        return next;
      });
    } else {
      setSelectedBuildGifts((current) => {
        const next = [...current];
        next[editingGiftSlot.index] = gift;
        return next;
      });
    }
    setEditingGiftSlot(null);
  };

  return (
    <section className="mt-[37px] w-full space-y-[40px]">
      <div className="grid h-[120px] grid-cols-[1fr_131px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-[#170c0a]">
          <SectionTitle>
            시작 키워드
            <br />
            &기프트
          </SectionTitle>
          <div className="flex items-center pl-[19px] pr-[32px]">
            <div className="grid grid-cols-5 gap-x-[10px] gap-y-[6px]">
              {KEYWORD_ICONS.map((icon, index) => (
                <KeywordIcon
                  key={icon}
                  src={icon}
                  isSelected={selectedKeywordIndex === index}
                  onClick={() => onSelectKeyword(index)}
                />
              ))}
            </div>
            <div className="ml-[32px] flex gap-[10px]">
              {selectedStartGifts.slice(0, 3).map((gift, index) => (
                <GiftSlotButton
                  key={`start-a-${index}`}
                  gift={gift}
                  isSelected={index === 2}
                  onClick={() =>
                    setEditingGiftSlot({ group: "start", index })
                  }
                />
              ))}
            </div>
            <div className="ml-[71px] flex gap-[12px]">
              {selectedStartGifts.slice(3, 6).map((gift, index) => (
                <GiftSlotButton
                  key={`start-b-${index}`}
                  gift={gift}
                  isSelected={index === 0}
                  onClick={() =>
                    setEditingGiftSlot({ group: "start", index: index + 3 })
                  }
                />
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-rows-[50px_50px] gap-[20px]">
          <ActionButton onClick={onResetKeyword}>키워드 리셋</ActionButton>
          <ActionButton>기프트 리셋</ActionButton>
        </div>
      </div>

      <div className="grid h-[120px] grid-cols-[1fr_131px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-[#170c0a]">
          <SectionTitle>기프트 빌드</SectionTitle>
          <div className="flex items-center gap-[8px] pl-[19px] pr-[20px]">
            {selectedBuildGifts.map((gift, index) => (
              <GiftSlotButton
                key={`build-${index}`}
                gift={gift}
                isSelected={index < 3}
                onClick={() =>
                  setEditingGiftSlot({ group: "build", index })
                }
              />
            ))}
          </div>
        </div>
        <ActionButton>
          에고 기프트
          <br />
          초기화
        </ActionButton>
      </div>
      {editingGiftSlot && (
        <EgoGiftSelectModal
          slotLabel={`${editingGiftSlot.group === "start" ? "시작" : "빌드"} 기프트 ${editingGiftSlot.index + 1}`}
          gifts={egoGifts}
          onClose={() => setEditingGiftSlot(null)}
          onSelect={setGiftSlot}
        />
      )}
    </section>
  );
}

function GiftSlotButton({
  gift,
  isSelected = false,
  onClick,
}: {
  gift: EgoGiftDto | null;
  isSelected?: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="shrink-0">
      {gift ? (
        <div
          className={`relative h-[70px] w-[70px] border-[5px] bg-[#3a2716] ${
            isSelected ? "border-[#996633] bg-[#6d421a]" : "border-[#281910]"
          }`}
        >
          <Image
            src={gift.image}
            alt={gift.name}
            fill
            sizes="70px"
            className="object-contain p-[6px]"
          />
        </div>
      ) : (
        <EmptyGift />
      )}
    </button>
  );
}

function EgoGiftSelectModal({
  slotLabel,
  gifts,
  onClose,
  onSelect,
}: {
  slotLabel: string;
  gifts: EgoGiftDto[];
  onClose: () => void;
  onSelect: (gift: EgoGiftDto) => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const filteredGifts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return gifts;
    return gifts.filter(
      (gift) =>
        gift.name.toLowerCase().includes(normalizedQuery) ||
        gift.nameEn.toLowerCase().includes(normalizedQuery) ||
        gift.keyword.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  }, [gifts, query]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-[46px]"
      onClick={onClose}
      onWheel={(event) => event.stopPropagation()}
    >
      <div
        className="flex h-[760px] w-[1040px] flex-col bg-[#170c0a] p-[28px] shadow-[0_0_0_1px_#6d421a]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-[48px] items-center justify-between">
          <div>
            <p className="text-[16px] leading-[20px] text-[#996633]">
              {slotLabel}
            </p>
            <h2 className="text-[30px] font-bold leading-[36px] text-[#ffd7ac]">
              E.G.O 기프트 선택
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[30px] leading-none text-[#996633]"
          >
            ×
          </button>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="기프트 이름 또는 키워드 검색"
          className="mt-[24px] h-[36px] w-full bg-[#281910] px-[12px] text-[16px] text-[#ffd7ac] outline-none shadow-[inset_0_0_0_1px_#6d421a] placeholder:text-[#6d421a]"
        />
        <div className="mt-[18px] min-h-0 flex-1 overflow-y-auto pr-[8px] [scrollbar-color:#6d421a_#281910] [scrollbar-width:thin]">
          <div className="grid grid-cols-6 gap-[10px]">
            {filteredGifts.map((gift) => (
              <button
                key={gift.id}
                type="button"
                onClick={() => onSelect(gift)}
                className="group bg-[#281910] p-[8px] text-left shadow-[inset_0_0_0_1px_#3a2716] hover:bg-[#6d421a] hover:shadow-[inset_0_0_0_1px_#996633]"
              >
                <span className="relative block aspect-square w-full bg-[#170c0a]">
                  {gift.image && (
                    <Image
                      src={gift.image}
                      alt={gift.name}
                      fill
                      sizes="128px"
                      className="object-contain p-[8px]"
                    />
                  )}
                </span>
                <span className="mt-[8px] block truncate text-[14px] font-bold leading-[18px] text-[#ffd7ac]">
                  {gift.name}
                </span>
                <span className="mt-[2px] block truncate text-[11px] leading-[14px] text-[#996633] group-hover:text-[#ffd7ac]/75">
                  {gift.keyword.join(", ") || gift.nameEn}
                </span>
              </button>
            ))}
          </div>
          {filteredGifts.length === 0 && (
            <div className="py-[80px] text-center text-[16px] text-[#6d421a]">
              검색 결과가 없습니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KeywordIcon({
  src,
  isSelected = false,
  onClick,
}: {
  src: string;
  isSelected?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative h-[31px] w-[31px] overflow-hidden border-[3px] ${
        isSelected
          ? "border-[#996633] bg-[#6d421a]"
          : "border-[#281910] bg-[#3a2716]"
      }`}
    >
      <Image src={src} alt="" fill sizes="31px" className="object-cover p-[1px]" />
    </button>
  );
}

function EmptyGift() {
  return (
    <div className="relative h-[70px] w-[70px] shrink-0 border-[5px] border-[#281910] bg-[#3a2716]">
      <Image
        src="/assets/keyword/가호.webp"
        alt=""
        fill
        sizes="70px"
        className="p-[16px] opacity-30 grayscale"
      />
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-end pr-[33px] font-pretendard text-[45px] font-bold leading-[45px] text-[#6d421a]">
      {children}
    </div>
  );
}

function ActionButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-[#170c0a] px-[10px] text-center text-[19px] leading-[23px] text-[#996633] shadow-[inset_0_0_0_1px_#996633] hover:bg-[#996633] hover:text-[#281910]"
    >
      {children}
    </button>
  );
}
