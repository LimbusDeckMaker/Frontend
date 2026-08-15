"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getDeck,
  postDeck,
  getPacks,
  getEgoGifts,
  getStarterBuffs,
} from "@/api/deckBuildingApi";
import type { PackDto, StarterBuffDto } from "@/api/deckBuildingApi";
import defaultUrl from "@/components/building/defaultUrl";
import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import { RESOURCE_ITEMS, ATTACK_ITEMS } from "@/components/building2/constants";
import { blessingStateWeight, toDeckSlot } from "@/utils/building2";
import type { DeckSlot, BlessingState } from "@/interfaces/building2";
import DeckNamePanel from "@/components/building2/DeckNamePanel";
import SinnerStrip from "@/components/building2/SinnerStrip";
import SummaryBar from "@/components/building2/SummaryBar";
import BlessingSection from "@/components/building2/BlessingSection";
import GiftRows from "@/components/building2/GiftRows";
import PackGrid from "@/components/building2/PackGrid";
import ThemePackSelectModal from "@/components/building2/ThemePackSelectModal";
import Building2Canvas from "@/components/building2/Building2Canvas";

const HELP_ICON_MASK = "/assets/building2/help-mask.png";

export default function Build2Page() {
  const router = useRouter();
  const storedUuid = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem("deckUuid"),
    () => null
  );
  const [deckCode, setDeckCode] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [isBlessingDetailsVisible, setIsBlessingDetailsVisible] =
    useState(false);
  const [selectedKeywordIndex, setSelectedKeywordIndex] = useState<
    number | null
  >(null);
  const [selectedStartGiftStarlight, setSelectedStartGiftStarlight] =
    useState(0);
  const [selectedThemePacks, setSelectedThemePacks] = useState<
    (PackDto | null)[]
  >(() => Array.from({ length: 15 }, () => null));
  const [editingThemePackFloor, setEditingThemePackFloor] = useState<
    number | null
  >(null);

  const { data: packs = [] } = useQuery({
    queryKey: ["packs"],
    queryFn: getPacks,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const { data: egoGifts = [] } = useQuery({
    queryKey: ["egoGifts"],
    queryFn: getEgoGifts,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const { data: starterBuffs = [] } = useQuery({
    queryKey: ["starterBuffs"],
    queryFn: getStarterBuffs,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const [blessingLevels, setBlessingLevels] = useState<BlessingState[]>([]);

  const resolvedBlessingLevels = useMemo(() => {
    if (blessingLevels.length === starterBuffs.length) return blessingLevels;
    return starterBuffs.map((): BlessingState => "inactive");
  }, [blessingLevels, starterBuffs]);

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
          egos.filter(
            (ego: EgoInfoDto) => ego.character === identity.sinnerName
          ),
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
        activeCards.reduce(
          (sum, card) => sum + (card.resources?.[index] ?? 0),
          0
        )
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

  const blessingStarTotal = useMemo(
    () =>
      starterBuffs.reduce(
        (sum, buff, index) =>
          sum +
          Number(buff.cost) *
            blessingStateWeight(resolvedBlessingLevels[index]),
        0
      ),
    [starterBuffs, resolvedBlessingLevels]
  );
  const starTotal = blessingStarTotal + selectedStartGiftStarlight;
  const startKeywordGiftSelectionLimit = useMemo(() => {
    const bonusCount = starterBuffs.reduce((total, buff, index) => {
      return (
        total +
        getStartKeywordGiftBonus(buff, resolvedBlessingLevels[index])
      );
    }, 0);

    return Math.min(3, 1 + bonusCount);
  }, [starterBuffs, resolvedBlessingLevels]);

  const createDeckPayload = () => ({
    name: "덱 빌드",
    deckList: [
      {
        name: "덱 빌드",
        identityList: cards.map((card) => card.id),
        egoList: cards.flatMap((card) => card.ego),
      },
    ],
  });

  const handleExtract = () => {
    saveDeck(createDeckPayload());
  };

  const handleSaveDeck = () => {
    saveDeck(createDeckPayload(), {
      onSuccess: (res) => {
        if (res.uuid) router.push(`/building2/${res.uuid}`);
      },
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
      const levels =
        prev.length === starterBuffs.length
          ? prev
          : starterBuffs.map((): BlessingState => "inactive");
      const next = [...levels];
      next[index] = levels[index] === state ? "inactive" : state;
      return next;
    });
  };

  const setAllBlessings = (state: BlessingState) => {
    setBlessingLevels((prev) => {
      const levels =
        prev.length === starterBuffs.length
          ? prev
          : starterBuffs.map((): BlessingState => "inactive");
      const nextState = levels.every((level) => level === state)
        ? "inactive"
        : state;
      return Array.from({ length: starterBuffs.length }, () => nextState);
    });
  };
  const handleChangeStartGiftStarlight = useCallback((starlight: number) => {
    setSelectedStartGiftStarlight(starlight);
  }, []);

  return (
    <main className="mx-0 mt-4 min-h-screen w-full max-w-full overflow-hidden px-0 pb-16 pt-0 font-pretendard text-primary-100">
      <Building2Canvas>
        <section className="relative h-[211px]">
          <h1 className="absolute left-[16px] top-0 font-title text-pc-headline leading-[50px] text-primary-100">
            덱 빌딩
          </h1>
          <div className="absolute left-[16px] top-[68px] space-y-[5px] text-pc-body leading-[23px] text-primary-200">
            <p>※덱빌딩 페이지는 PC 환경에 최적화되어 있습니다.</p>
            <p>※미사용 수감자는 합산에 포함되지 않습니다.</p>
            <p>
              ※덱 빌드 저장을 통해 에고기프트 체크리스트를 이용할 수 있습니다.
            </p>
          </div>

          <div className="absolute left-[16px] top-[177px] h-[34px] w-[724px]">
            <div className="absolute inset-y-0 left-0 w-[714px] rounded-[2px] bg-primary-300" />
            <div className="absolute inset-y-0 left-[464px] w-[130px] bg-primary-200" />
            <div className="absolute inset-y-0 left-[594px] w-[130px] rounded-r-[3px] bg-primary-400" />
            <input
              aria-label="덱 코드"
              value={deckCode}
              onChange={(event) => setDeckCode(event.currentTarget.value)}
              placeholder="ABYGKL0053MNO456PQ컬러 미변경"
              className="absolute left-[10px] top-0 h-full w-[350px] bg-transparent text-pc-body text-primary-450 outline-none placeholder:text-primary-450"
            />
            <button
              type="button"
              onClick={handleExtract}
              className="absolute inset-y-0 left-[464px] w-[130px] text-pc-body text-primary-100"
            >
              {isPostingDeck ? "생성 중" : "코드 생성"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!deckCode}
              className="absolute inset-y-0 left-[594px] w-[130px] text-pc-body text-primary-100 disabled:opacity-45"
            >
              {isCopied ? "복사 완료" : "코드 복사"}
            </button>
          </div>
          <button
            type="button"
            aria-label="도움말"
            className="absolute left-[991px] top-[177px] flex h-[34px] w-[35px] items-center justify-center rounded-[3px] bg-primary-200"
          >
            <span
              aria-hidden="true"
              className="block size-[31px] bg-primary-100"
              style={{
                WebkitMaskImage: `url(${HELP_ICON_MASK})`,
                maskImage: `url(${HELP_ICON_MASK})`,
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskSize: "31px 31px",
                maskSize: "31px 31px",
              }}
            />
          </button>
          <button
            type="button"
            onClick={handleSaveDeck}
            className="absolute left-[1046px] top-[177px] h-[34px] w-[200px] rounded-[3px] bg-primary-200 text-pc-body font-bold text-primary-100"
          >
            덱 빌드 저장하기
          </button>
        </section>

        <DeckNamePanel />
        <SinnerStrip cards={cards} isLoading={isLoadingDeck} />
        <SummaryBar
          resourceCounts={resourceCounts}
          attackCounts={attackCounts}
        />
        <BlessingSection
          starterBuffs={starterBuffs}
          levels={resolvedBlessingLevels}
          isShowingDetails={isBlessingDetailsVisible}
          starTotal={starTotal}
          onToggleDetails={() => setIsBlessingDetailsVisible((value) => !value)}
          onSetLevel={setBlessing}
          onSetAll={setAllBlessings}
        />
        <GiftRows
          egoGifts={egoGifts}
          selectedKeywordIndex={selectedKeywordIndex}
          startKeywordGiftSelectionLimit={startKeywordGiftSelectionLimit}
          onChangeStartGiftStarlight={handleChangeStartGiftStarlight}
          onSelectKeyword={(index) =>
            setSelectedKeywordIndex((current) =>
              current === index ? null : index
            )
          }
          onResetKeyword={() => setSelectedKeywordIndex(null)}
        />
        <PackGrid
          selectedPacks={selectedThemePacks}
          onOpenPack={(floorIndex) => setEditingThemePackFloor(floorIndex)}
        />
      </Building2Canvas>
      {editingThemePackFloor !== null && packs.length > 0 && (
        <ThemePackSelectModal
          floorIndex={editingThemePackFloor}
          packs={packs}
          selectedPack={selectedThemePacks[editingThemePackFloor]}
          selectedPacks={selectedThemePacks}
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

function getStartKeywordGiftBonus(
  buff: StarterBuffDto,
  level: BlessingState
) {
  if (level === "inactive") return 0;
  if (!/쏟아지는 유성우|완전한 가능성/.test(buff.name)) return 0;

  return 1;
}
