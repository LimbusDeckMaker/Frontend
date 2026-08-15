"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import html2canvas from "html2canvas";
import { useQuery } from "@tanstack/react-query";
import { getDeck, getStarterBuffs } from "@/api/deckBuildingApi";
import defaultUrl from "@/components/building/defaultUrl";
import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import type { DeckSlot } from "@/interfaces/building2";
import { RESOURCE_ITEMS, ATTACK_ITEMS } from "@/components/building2/constants";
import { blessingStateWeight, toDeckSlot } from "@/utils/building2";
import DeckNamePanel from "@/components/building2/DeckNamePanel";
import SinnerStrip from "@/components/building2/SinnerStrip";
import SummaryBar from "@/components/building2/SummaryBar";
import SavedBlessingSection from "@/components/building2/SavedBlessingSection";
import SavedGiftRows from "@/components/building2/SavedGiftRows";
import SavedPackGrid from "@/components/building2/SavedPackGrid";
import Building2Canvas from "@/components/building2/Building2Canvas";

const CAMERA_ICON_MASK = "/assets/building2/camera-mask.png";

export default function SavedDeckPageClient({ uuid }: { uuid: string }) {
  const router = useRouter();
  const captureRef = useRef<HTMLDivElement>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const storedUuid = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem("deckUuid"),
    () => null
  );

  const { data: starterBuffs = [] } = useQuery({
    queryKey: ["starterBuffs"],
    queryFn: getStarterBuffs,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const { data: deckSlots, isLoading: isLoadingDeck } = useQuery({
    queryKey: ["deck", uuid],
    queryFn: () => getDeck(uuid),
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
  const starTotal = useMemo(
    () =>
      starterBuffs.reduce(
        (sum, buff) => sum + Number(buff.cost) * blessingStateWeight("inactive"),
        0
      ),
    [starterBuffs]
  );
  const selectedPacks = useMemo(() => Array.from({ length: 15 }, () => null), []);
  const isAuthor = storedUuid === uuid;

  const downloadScreenshot = async () => {
    if (!captureRef.current) return;
    setIsCapturing(true);
    try {
      await document.fonts?.ready;
      const canvas = await html2canvas(captureRef.current, {
        allowTaint: false,
        backgroundColor: null,
        imageTimeout: 15000,
        logging: false,
        scale: 2,
        useCORS: true,
        windowWidth: 1440,
      });
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/png");
      });
      if (!blob) throw new Error("이미지 생성에 실패했습니다.");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `baslimbus-deck-${uuid}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("스크린샷 저장 실패:", error);
      alert("스크린샷 저장에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <main
      ref={captureRef}
      className="mx-0 mt-4 min-h-screen w-full max-w-full overflow-hidden bg-primary-500 px-0 pb-16 pt-0 font-pretendard text-primary-100"
    >
      <Building2Canvas>
        <section className="relative h-[211px]">
          <h1 className="absolute left-[16px] top-0 font-title text-pc-headline leading-[50px] text-primary-100">
            덱 빌딩
          </h1>
          <div className="absolute left-[16px] top-[68px] space-y-[5px] text-pc-body leading-[23px] text-primary-200">
            <p>※PC 환경에서만 이용이 가능합니다.</p>
            <p>※미사용 수감자는 합산에 포함되지 않습니다.</p>
            <p>※로그인 유저는 작성한 덱을 저장할 수 있습니다.</p>
          </div>

          <div className="absolute left-[16px] top-[177px] h-[34px] w-[724px]">
            <div className="absolute inset-y-0 left-0 w-[714px] rounded-[2px] bg-primary-300" />
            <div className="absolute inset-y-0 left-[464px] w-[130px] bg-primary-200" />
            <div className="absolute inset-y-0 left-[589px] w-[135px] rounded-r-[3px] bg-primary-400" />
            <p className="absolute left-[10px] top-0 flex h-full w-[350px] items-center truncate text-pc-body text-primary-450">
              {uuid}
            </p>
            <button
              type="button"
              className="absolute inset-y-0 left-[464px] w-[130px] text-pc-body text-primary-100"
            >
              코드 생성
            </button>
            <button
              type="button"
              className="absolute inset-y-0 left-[594px] w-[130px] text-pc-body text-primary-100"
              onClick={() => navigator.clipboard.writeText(uuid)}
            >
              코드 복사
            </button>
          </div>

          <button
            type="button"
            onClick={downloadScreenshot}
            disabled={isCapturing}
            className="absolute left-[911px] top-[177px] flex h-[34px] w-[135px] items-center justify-center gap-[8px] rounded-[3px] bg-primary-200 text-pc-body font-bold text-primary-100 disabled:opacity-60"
          >
            <span
              aria-hidden="true"
              className="block h-[29px] w-[30px] bg-primary-100"
              style={{
                WebkitMaskImage: `url(${CAMERA_ICON_MASK})`,
                maskImage: `url(${CAMERA_ICON_MASK})`,
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskSize: "25px 25px",
                maskSize: "25px 25px",
              }}
            />
            {isCapturing ? "저장 중" : "스크린샷"}
          </button>

          {isAuthor && (
            <button
              type="button"
              onClick={() => router.push("/building2")}
              className="absolute left-[1066px] top-[177px] h-[34px] w-[180px] rounded-[3px] bg-primary-200 text-pc-body font-bold text-primary-100"
            >
              덱 빌드 수정하기
            </button>
          )}
        </section>

        <DeckNamePanel />
        <SinnerStrip cards={cards} isLoading={isLoadingDeck} />
        <SummaryBar
          resourceCounts={resourceCounts}
          attackCounts={attackCounts}
        />
        <SavedBlessingSection starTotal={starTotal} />
        <SavedGiftRows />
        <SavedPackGrid selectedPacks={selectedPacks} onOpenPack={() => {}} />
      </Building2Canvas>
    </main>
  );
}
