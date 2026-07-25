"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getDeck, postDeck } from "@/api/deckBuildingApi";
import defaultUrl from "@/components/building/defaultUrl";
import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import {
  RESOURCE_ITEMS,
  ATTACK_ITEMS,
  BLESSING_SOURCE,
  THEME_PACK_OPTIONS,
  blessingStateWeight,
  toDeckSlot,
  type DeckSlot,
  type BlessingState,
  type ThemePackOption,
} from "@/components/building2/constants";
import DeckNamePanel from "@/components/building2/DeckNamePanel";
import SinnerStrip from "@/components/building2/SinnerStrip";
import SummaryBar from "@/components/building2/SummaryBar";
import BlessingSection from "@/components/building2/BlessingSection";
import GiftRows from "@/components/building2/GiftRows";
import PackGrid from "@/components/building2/PackGrid";
import ThemePackSelectModal from "@/components/building2/ThemePackSelectModal";

export default function Build2Page() {
  const [storedUuid] = useState(() =>
    typeof window === "undefined" ? null : localStorage.getItem("deckUuid")
  );
  const [deckCode, setDeckCode] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [isBlessingDetailsVisible, setIsBlessingDetailsVisible] = useState(false);
  const [selectedKeywordIndex, setSelectedKeywordIndex] = useState<number | null>(null);
  const [selectedThemePacks, setSelectedThemePacks] = useState<(ThemePackOption | null)[]>(
    () => Array.from({ length: 15 }, () => null)
  );
  const [editingThemePackFloor, setEditingThemePackFloor] = useState<number | null>(null);
  const [blessingLevels, setBlessingLevels] = useState<BlessingState[]>(
    () => BLESSING_SOURCE.map((): BlessingState => "inactive")
  );

  const { data: deckSlots, isLoading: isLoadingDeck } = useQuery({
    queryKey: ["deck", storedUuid],
    queryFn: () => getDeck(storedUuid!),
    enabled: !!storedUuid,
    staleTime: Infinity,
    gcTime: 0,
    select: (res) => {
      const deck = res.deckList?.[0];
      const identities = deck?.identityListInfoDto ?? [];
      const egos = deck?.egoListInfoDto ?? [];
      if (!identities.length) return null;
      return identities.map((identity: IdentityListInfoDto, index: number) =>
        toDeckSlot(
          identity,
          egos.filter((ego: EgoInfoDto) => ego.character === identity.sinnerName),
          index
        )
      );
    },
  });

  const cards = deckSlots ?? (defaultUrl as DeckSlot[]);

  const { mutate: saveDeck, isPending: isPostingDeck } = useMutation({
    mutationFn: postDeck,
    onSuccess: (res) => {
      if (res.uuid) localStorage.setItem("deckUuid", res.uuid);
      if (res.limbusDeckKeyList?.length) setDeckCode(res.limbusDeckKeyList[0]);
    },
    onError: (error) => {
      console.error("POST /deck 실패:", error);
    },
  });

  const activeCards = useMemo(
    () => cards.filter((card) => card.useCase === "편성"),
    [cards]
  );

  const resourceCounts = useMemo(
    () =>
      RESOURCE_ITEMS.map((_, index) =>
        activeCards.reduce((sum, card) => sum + (card.resources?.[index] ?? 0), 0)
      ),
    [activeCards]
  );

  const attackCounts = useMemo(
    () =>
      ATTACK_ITEMS.map((_, index) =>
        activeCards.reduce((sum, card) => sum + (card.types?.[index] ?? 0), 0)
      ),
    [activeCards]
  );

  const starTotal = useMemo(
    () =>
      BLESSING_SOURCE.reduce(
        (sum, blessing, index) =>
          sum + blessing.cost * blessingStateWeight(blessingLevels[index]),
        0
      ),
    [blessingLevels]
  );

  const handleExtract = () => {
    saveDeck({
      name: "덱 빌드",
      deckList: [
        {
          name: "덱 빌드",
          identityList: cards.map((card) => card.id),
          egoList: cards.flatMap((card) => card.ego),
        },
      ],
    });
  };

  const handleCopy = async () => {
    if (!deckCode) return;
    try {
      await navigator.clipboard.writeText(deckCode);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = deckCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 1600);
  };

  const setBlessing = (index: number, state: BlessingState) => {
    setBlessingLevels((prev) => {
      const next = [...prev];
      next[index] = prev[index] === state ? "inactive" : state;
      return next;
    });
  };

  const setAllBlessings = (state: BlessingState) => {
    setBlessingLevels((prev) => {
      const nextState = prev.every((level) => level === state)
        ? "inactive"
        : state;
      return Array.from({ length: BLESSING_SOURCE.length }, () => nextState);
    });
  };

  return (
    <main className="-mx-[53px] min-h-screen w-[1258px] max-w-[1258px] px-0 pb-[130px] pt-[52px] font-pretendard text-[#ffd7ac]">
      <section className="relative">
        <h1 className="font-title text-[45px] leading-[50px] text-[#ffd7ac]">
          덱 빌딩
        </h1>
        <div className="mt-[14px] space-y-[5px] pl-4 text-[19px] leading-[23px] text-[#996633]">
          <p>※PC 환경에서만 이용이 가능합니다.</p>
          <p>※미사용 수감자는 합산에 포함되지 않습니다.</p>
          <p>※덱 빌드 저장을 통해 에고기프트 체크리스트를 이용할 수 있습니다.</p>
        </div>

        <div className="mt-[53px] flex h-[34px] items-center justify-between gap-[18px]">
          <div className="flex h-full w-[724px] overflow-hidden rounded-[3px] bg-[#6d421a]">
            <input
              aria-label="덱 코드"
              value={deckCode}
              onChange={(event) => setDeckCode(event.currentTarget.value)}
              placeholder="ABYGKL0053MNO456PQ컬러 미변경"
              className="h-full min-w-0 flex-1 bg-[#6d421a] px-[10px] text-[19px] text-[#281910] outline-none placeholder:text-[#281910]"
            />
            <button
              type="button"
              onClick={handleExtract}
              className="h-full w-[130px] bg-[#996633] text-[19px] text-[#ffd7ac]"
            >
              {isPostingDeck ? "생성 중" : "코드 생성"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!deckCode}
              className="h-full w-[130px] bg-[#3a2716] text-[19px] text-[#ffd7ac] disabled:opacity-45"
            >
              {isCopied ? "복사 완료" : "코드 복사"}
            </button>
          </div>
          <button
            type="button"
            aria-label="도움말"
            className="ml-auto flex h-[34px] w-[35px] items-center justify-center rounded-[3px] bg-[#3a2716] text-[18px] font-bold text-[#996633]"
          >
            !
          </button>
          <button
            type="button"
            onClick={handleExtract}
            className="h-[34px] w-[200px] rounded-[3px] bg-[#996633] text-[19px] font-bold text-[#ffd7ac]"
          >
            덱 빌드 저장하기
          </button>
        </div>
      </section>

      <DeckNamePanel />
      <SinnerStrip cards={cards} isLoading={isLoadingDeck} />
      <SummaryBar resourceCounts={resourceCounts} attackCounts={attackCounts} />
      <BlessingSection
        levels={blessingLevels}
        isShowingDetails={isBlessingDetailsVisible}
        starTotal={starTotal}
        onToggleDetails={() => setIsBlessingDetailsVisible((value) => !value)}
        onSetLevel={setBlessing}
        onSetAll={setAllBlessings}
      />
      <GiftRows
        selectedKeywordIndex={selectedKeywordIndex}
        onSelectKeyword={(index) =>
          setSelectedKeywordIndex((current) => (current === index ? null : index))
        }
        onResetKeyword={() => setSelectedKeywordIndex(null)}
      />
      <PackGrid
        selectedPacks={selectedThemePacks}
        onOpenPack={(floorIndex) => setEditingThemePackFloor(floorIndex)}
      />
      {editingThemePackFloor !== null && (
        <ThemePackSelectModal
          floorIndex={editingThemePackFloor}
          packs={THEME_PACK_OPTIONS}
          selectedPack={selectedThemePacks[editingThemePackFloor]}
          onClose={() => setEditingThemePackFloor(null)}
          onSelect={(pack) => {
            setSelectedThemePacks((current) => {
              const next = [...current];
              next[editingThemePackFloor] = pack;
              return next;
            });
            setEditingThemePackFloor(null);
          }}
        />
      )}
    </main>
  );
}
