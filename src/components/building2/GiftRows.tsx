import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { EgoGiftDto } from "@/api/deckBuildingApi";
import {
  GIFT_ICON,
  KEYWORD_ICONS,
  START_GIFT_KEYWORD_NAMES,
  START_GIFT_METADATA_BY_NAME,
  START_GIFT_NAMES_BY_KEYWORD,
} from "./constants";
import { EGO_GIFT_TABLE_METADATA_BY_NAME } from "./egoGiftTableMetadata";

const EGO_GIFT_SELECTION_LIMIT = 3;
const BUILD_GIFT_ROW_SIZE = 10;
const START_GIFT_SEARCH_COSTS = [70, 90, 110] as const;
const UNIVERSAL_KEYWORD = "범용";
const EMPTY_GIFT_BACKGROUND_IMAGE =
  'url("data:image/svg+xml;utf8,<svg viewBox=\'0 0 70 70\' xmlns=\'http://www.w3.org/2000/svg\' preserveAspectRatio=\'none\'><g transform=\'matrix(-3.5 3.5 -3.5 -3.5 35 35)\' opacity=\'1\'><rect height=\'190\' width=\'100\' fill=\'url(%23grad)\' id=\'quad\' shape-rendering=\'crispEdges\'/><use href=\'%23quad\' transform=\'scale(1 -1)\'/><use href=\'%23quad\' transform=\'scale(-1 1)\'/><use href=\'%23quad\' transform=\'scale(-1 -1)\'/></g><defs><linearGradient id=\'grad\' gradientUnits=\'userSpaceOnUse\' x2=\'5\' y2=\'5\'><stop stop-color=\'rgba(24,16,14,1)\' offset=\'0.75\'/><stop stop-color=\'rgba(41,28,18,1)\' offset=\'0.825\'/><stop stop-color=\'rgba(58,39,22,1)\' offset=\'0.9\'/><stop stop-color=\'rgba(40,25,16,1)\' offset=\'1\'/></linearGradient></defs></svg>")';
const SELECTED_EMPTY_GIFT_BACKGROUND_IMAGE =
  'url("data:image/svg+xml;utf8,<svg viewBox=\'0 0 70 70\' xmlns=\'http://www.w3.org/2000/svg\' preserveAspectRatio=\'none\'><g transform=\'matrix(-3.5 3.5 -3.5 -3.5 35 35)\' opacity=\'1\'><rect height=\'190\' width=\'100\' fill=\'url(%23grad)\' id=\'quad\' shape-rendering=\'crispEdges\'/><use href=\'%23quad\' transform=\'scale(1 -1)\'/><use href=\'%23quad\' transform=\'scale(-1 1)\'/><use href=\'%23quad\' transform=\'scale(-1 -1)\'/></g><defs><linearGradient id=\'grad\' gradientUnits=\'userSpaceOnUse\' x2=\'5\' y2=\'5\'><stop stop-color=\'rgba(109,66,26,1)\' offset=\'0.75\'/><stop stop-color=\'rgba(153,102,51,1)\' offset=\'0.875\'/><stop stop-color=\'rgba(109,66,26,1)\' offset=\'1\'/></linearGradient></defs></svg>")';
const MODAL_KEYWORD_OPTIONS = [
  ...START_GIFT_KEYWORD_NAMES,
  UNIVERSAL_KEYWORD,
] as const;
const MODAL_FILTER_POSITION_CLASSES = [
  "left-0",
  "left-[4.6875rem]",
  "left-[9.375rem]",
  "left-[14.0625rem]",
  "left-[18.75rem]",
  "left-[23.4375rem]",
  "left-[28.125rem]",
  "left-[32.8125rem]",
  "left-[37.5rem]",
  "left-[42.1875rem]",
  "left-[47.1875rem]",
] as const;
const ROMAN_GRADE_BY_VALUE: Record<string, string> = {
  "1": "Ⅰ",
  "2": "Ⅱ",
  "3": "Ⅲ",
  "4": "Ⅳ",
  "5": "Ⅴ",
  I: "Ⅰ",
  II: "Ⅱ",
  III: "Ⅲ",
  IV: "Ⅳ",
  V: "Ⅴ",
  Ⅰ: "Ⅰ",
  Ⅱ: "Ⅱ",
  Ⅲ: "Ⅲ",
  Ⅳ: "Ⅳ",
  Ⅴ: "Ⅴ",
};
const GRADE_VALUE_BY_ROMAN: Record<string, number> = {
  Ⅰ: 1,
  Ⅱ: 2,
  Ⅲ: 3,
  Ⅳ: 4,
  Ⅴ: 5,
};

type EgoGiftSortMode = "grade" | "keyword";
type DisplayEgoGift = {
  gift: EgoGiftDto;
  gradeLabel: string;
  gradeValue: number;
  keywordLabel: string;
  starlight: number;
};
type EgoGiftModalMode = "start" | "build";

export default function GiftRows({
  egoGifts,
  selectedKeywordIndex,
  startKeywordGiftSelectionLimit,
  onChangeStartGiftStarlight,
  onSelectKeyword,
  onResetKeyword,
}: {
  egoGifts: EgoGiftDto[];
  selectedKeywordIndex: number | null;
  startKeywordGiftSelectionLimit: number;
  onChangeStartGiftStarlight: (starlight: number) => void;
  onSelectKeyword: (index: number) => void;
  onResetKeyword: () => void;
}) {
  const [selectedStartGifts, setSelectedStartGifts] = useState<
    (EgoGiftDto | null)[]
  >(() => Array.from({ length: 6 }, () => null));
  const [selectedBuildGifts, setSelectedBuildGifts] = useState<EgoGiftDto[]>(
    []
  );
  const [isStartGiftModalOpen, setIsStartGiftModalOpen] = useState(false);
  const [isBuildGiftModalOpen, setIsBuildGiftModalOpen] = useState(false);
  const [isBuildGiftListExpanded, setIsBuildGiftListExpanded] =
    useState(false);
  const startKeywordGiftLimit = Math.min(
    3,
    Math.max(1, startKeywordGiftSelectionLimit)
  );

  const keywordStartGifts = useMemo(() => {
    if (selectedKeywordIndex === null) return [];

    const giftNames = START_GIFT_NAMES_BY_KEYWORD[selectedKeywordIndex] ?? [];
    return giftNames
      .map((giftName) => egoGifts.find((gift) => gift.name === giftName))
      .filter((gift): gift is EgoGiftDto => Boolean(gift));
  }, [egoGifts, selectedKeywordIndex]);
  const selectedKeywordStartGifts = useMemo(() => {
    const keywordStartGiftIds = new Set(
      keywordStartGifts.map((gift) => gift.id)
    );

    return selectedStartGifts
      .slice(0, 3)
      .filter((gift): gift is EgoGiftDto => {
        return Boolean(gift && keywordStartGiftIds.has(gift.id));
      })
      .slice(-startKeywordGiftLimit);
  }, [keywordStartGifts, selectedStartGifts, startKeywordGiftLimit]);

  const startGiftPreviewSlots = Array.from({ length: 3 }, (_, index) => {
    return keywordStartGifts[index] ?? null;
  });
  const selectedStartGiftStarlight = useMemo(() => {
    const keywordGiftStarlight = selectedKeywordStartGifts.reduce(
      (total, gift) => {
        return total + getDisplayEgoGift(gift).starlight;
      },
      0
    );
    const selectedGiftSearchStarlight = selectedStartGifts
      .slice(3, 6)
      .reduce((total, gift, index) => {
        if (!gift) return total;
        return total + getStartGiftSearchCost(index);
      }, 0);

    return keywordGiftStarlight + selectedGiftSearchStarlight;
  }, [selectedKeywordStartGifts, selectedStartGifts]);

  useEffect(() => {
    onChangeStartGiftStarlight(selectedStartGiftStarlight);
  }, [onChangeStartGiftStarlight, selectedStartGiftStarlight]);

  const selectKeywordStartGift = (gift: EgoGiftDto) => {
    setSelectedStartGifts((current) => {
      const next = [...current];
      const currentKeywordGifts = selectedKeywordStartGifts;
      const isSelected = currentKeywordGifts.some((currentGift) => {
        return currentGift.id === gift.id;
      });
      const nextSelectedKeywordGifts = (
        isSelected
          ? currentKeywordGifts.filter((currentGift) => {
              return currentGift.id !== gift.id;
            })
          : [
              ...currentKeywordGifts.filter((currentGift) => {
                return currentGift.id !== gift.id;
              }),
              gift,
            ]
      ).slice(-startKeywordGiftLimit);

      for (let slotIndex = 0; slotIndex < 3; slotIndex += 1) {
        next[slotIndex] = nextSelectedKeywordGifts[slotIndex] ?? null;
      }

      return next;
    });
  };
  const clearKeywordStartGifts = () => {
    setSelectedStartGifts((current) => {
      const next = [...current];
      for (let index = 0; index < EGO_GIFT_SELECTION_LIMIT; index += 1) {
        next[index] = null;
      }
      return next;
    });
  };
  const handleSelectKeyword = (index: number) => {
    if (selectedKeywordIndex === index) {
      clearKeywordStartGifts();
    }

    onSelectKeyword(index);
  };
  const resetKeywordSelection = () => {
    clearKeywordStartGifts();
    onResetKeyword();
  };
  const resetStartGifts = () => {
    setSelectedStartGifts((current) => {
      const next = [...current];
      for (let index = 0; index < EGO_GIFT_SELECTION_LIMIT; index += 1) {
        next[index + EGO_GIFT_SELECTION_LIMIT] = null;
      }
      return next;
    });
  };
  const setSelectedModalStartGifts = (gifts: EgoGiftDto[]) => {
    setSelectedStartGifts((current) => {
      const next = [...current];
      for (let index = 0; index < EGO_GIFT_SELECTION_LIMIT; index += 1) {
        next[index + 3] = gifts[index] ?? null;
      }
      return next;
    });
  };
  const resetBuildGifts = () => {
    setSelectedBuildGifts([]);
    setIsBuildGiftListExpanded(false);
  };
  const hasCollapsedBuildGifts =
    selectedBuildGifts.length > BUILD_GIFT_ROW_SIZE;
  const isShowingExpandedBuildGifts =
    isBuildGiftListExpanded && hasCollapsedBuildGifts;
  const visibleCollapsedBuildGifts = hasCollapsedBuildGifts
    ? selectedBuildGifts.slice(0, BUILD_GIFT_ROW_SIZE - 1)
    : selectedBuildGifts;

  return (
    <section className="ml-[16px] mt-[51px] w-[1230px] space-y-[40px]">
      <div className="grid h-[120px] grid-cols-[1083px_131px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-primary-500">
          <SectionTitle>
            시작 키워드
            <br />
            &기프트
          </SectionTitle>
          <div className="flex items-center pl-[19px] pr-[32px]">
            <div className="grid grid-cols-5 gap-x-[10px] gap-y-[6px]">
              {KEYWORD_ICONS.map((icon, index) => (
                <KeywordIcon
                  key={`${icon}-${index}`}
                  src={icon}
                  isSelected={selectedKeywordIndex === index}
                  onClick={() => handleSelectKeyword(index)}
                />
              ))}
            </div>
            <div className="ml-[32px] flex gap-[10px]">
              {startGiftPreviewSlots.map((gift, index) => (
                <GiftSlotButton
                  key={`start-a-${index}`}
                  gift={gift}
                  isSelected={Boolean(
                    gift &&
                      selectedKeywordStartGifts.some(
                        (selectedGift) => selectedGift.id === gift.id
                      )
                  )}
                  onClick={() => {
                    if (gift && selectedKeywordIndex !== null) {
                      selectKeywordStartGift(gift);
                    }
                  }}
                />
              ))}
            </div>
            <div className="ml-[71px] flex gap-[12px]">
              {selectedStartGifts.slice(3, 6).map((gift, index) => (
                <GiftSlotButton
                  key={`start-b-${index}`}
                  gift={gift}
                  isSelected={Boolean(
                    gift && selectedStartGifts[index + 3]?.id === gift.id
                  )}
                  onClick={() => setIsStartGiftModalOpen(true)}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-rows-[50px_50px] gap-[20px]">
          <ActionButton onClick={resetKeywordSelection}>
            키워드 리셋
          </ActionButton>
          <ActionButton onClick={resetStartGifts}>기프트 리셋</ActionButton>
        </div>
      </div>

      <div className="grid min-h-[120px] grid-cols-[1083px_131px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-primary-500">
          <SectionTitle>기프트 빌드</SectionTitle>
          <div className="flex items-center py-[25px] pl-[19px] pr-5">
            <div className="grid grid-cols-[repeat(10,70px)] gap-2">
              {(isShowingExpandedBuildGifts
                ? selectedBuildGifts
                : visibleCollapsedBuildGifts
              ).map((gift) => (
                <GiftSlotButton
                  key={`build-${gift.id}`}
                  gift={gift}
                  onClick={() => setIsBuildGiftModalOpen(true)}
                />
              ))}
              {!hasCollapsedBuildGifts &&
                Array.from(
                  {
                    length:
                      BUILD_GIFT_ROW_SIZE - visibleCollapsedBuildGifts.length,
                  },
                  (_, index) => (
                    <GiftSlotButton
                      key={`build-empty-${index}`}
                      gift={null}
                      onClick={() => setIsBuildGiftModalOpen(true)}
                    />
                  )
                )}
              {hasCollapsedBuildGifts && !isShowingExpandedBuildGifts && (
                <AddGiftButton
                  onClick={() => setIsBuildGiftListExpanded(true)}
                />
              )}
              {isShowingExpandedBuildGifts && (
                <CollapseGiftButton
                  onClick={() => setIsBuildGiftListExpanded(false)}
                />
              )}
            </div>
          </div>
        </div>
        <ActionButton onClick={resetBuildGifts}>
          에고 기프트
          <br />
          초기화
        </ActionButton>
      </div>
      {isStartGiftModalOpen && (
        <EgoGiftSelectModal
          gifts={egoGifts}
          selectedGifts={selectedStartGifts
            .slice(3, 6)
            .filter((gift): gift is EgoGiftDto => Boolean(gift))}
          mode="start"
          onApply={setSelectedModalStartGifts}
          onClose={() => setIsStartGiftModalOpen(false)}
        />
      )}
      {isBuildGiftModalOpen && (
        <EgoGiftSelectModal
          gifts={egoGifts}
          selectedGifts={selectedBuildGifts}
          mode="build"
          onApply={setSelectedBuildGifts}
          onClose={() => setIsBuildGiftModalOpen(false)}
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
  const displayGift = gift ? getDisplayEgoGift(gift) : null;

  return (
    <button type="button" onClick={onClick} className="shrink-0">
      {gift ? (
        <GiftSlotFrame isSelected={isSelected}>
          {gift.image && (
            <span className="relative z-10 h-[60px] w-[60px]">
              <Image
                src={gift.image}
                alt={gift.name}
                fill
                sizes="60px"
                className={`object-contain p-px ${
                  isSelected ? "brightness-110" : ""
                }`}
              />
            </span>
          )}
          {displayGift && <GiftMarkers gift={displayGift} />}
        </GiftSlotFrame>
      ) : (
        <EmptyGift isSelected={isSelected} />
      )}
    </button>
  );
}

function GiftSlotFrame({
  children,
  isSelected = false,
}: {
  children: React.ReactNode;
  isSelected?: boolean;
}) {
  return (
    <div
      className="relative flex h-[70px] w-[70px] shrink-0 items-center justify-center overflow-hidden rounded-[1px]"
      style={{
        backgroundImage: isSelected
          ? SELECTED_EMPTY_GIFT_BACKGROUND_IMAGE
          : EMPTY_GIFT_BACKGROUND_IMAGE,
        backgroundSize: "100% 100%",
      }}
    >
      {children}
    </div>
  );
}

function AddGiftButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="shrink-0">
      <GiftSlotFrame>
        <span className="relative z-10 font-pretendard text-pc-headline font-normal leading-none text-primary-100">
          +
        </span>
      </GiftSlotFrame>
    </button>
  );
}

function CollapseGiftButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="shrink-0">
      <GiftSlotFrame>
        <span className="relative z-10 font-pretendard text-pc-headline font-normal leading-none text-primary-100">
          -
        </span>
      </GiftSlotFrame>
    </button>
  );
}

function EgoGiftSelectModal({
  gifts,
  selectedGifts,
  mode,
  onApply,
  onClose,
}: {
  gifts: EgoGiftDto[];
  selectedGifts: EgoGiftDto[];
  mode: EgoGiftModalMode;
  onApply: (gifts: EgoGiftDto[]) => void;
  onClose: () => void;
}) {
  const isBuildMode = mode === "build";
  const [sortMode, setSortMode] = useState<EgoGiftSortMode>("grade");
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [draftSelectedGifts, setDraftSelectedGifts] =
    useState<EgoGiftDto[]>(selectedGifts);
  const [portalRoot] = useState<HTMLElement | null>(() => {
    if (typeof document === "undefined") return null;
    return document.body;
  });

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, []);

  const displayGifts = useMemo(() => {
    const selectedKeywordSet = new Set(selectedKeywords);
    const selectableGifts = isBuildMode ? gifts : getSelectableStartGifts(gifts);

    return selectableGifts
      .map((gift) => getDisplayEgoGift(gift))
      .filter((gift) => {
        if (selectedKeywordSet.size === 0) return true;
        return selectedKeywordSet.has(gift.keywordLabel);
      })
      .sort((leftGift, rightGift) => {
        const keywordOrderGap =
          getKeywordOrder(leftGift.keywordLabel, selectedKeywords) -
          getKeywordOrder(rightGift.keywordLabel, selectedKeywords);
        if (keywordOrderGap !== 0) return keywordOrderGap;

        if (leftGift.gradeValue !== rightGift.gradeValue) {
          return rightGift.gradeValue - leftGift.gradeValue;
        }

        return leftGift.gift.name.localeCompare(rightGift.gift.name, "ko");
      });
  }, [gifts, isBuildMode, selectedKeywords]);

  const groupedGifts = useMemo(() => {
    const groupByKey = new Map<string, DisplayEgoGift[]>();

    displayGifts.forEach((gift) => {
      const key = sortMode === "grade" ? gift.gradeLabel : gift.keywordLabel;
      const groupGifts = groupByKey.get(key) ?? [];
      groupGifts.push(gift);
      groupByKey.set(key, groupGifts);
    });

    return Array.from(groupByKey.entries()).sort(([leftKey], [rightKey]) => {
      if (sortMode === "grade") {
        return getGradeValue(rightKey) - getGradeValue(leftKey);
      }

      return (
        getKeywordOrder(leftKey, selectedKeywords) -
        getKeywordOrder(rightKey, selectedKeywords)
      );
    });
  }, [displayGifts, selectedKeywords, sortMode]);

  const totalStarlight = draftSelectedGifts.reduce((total, _, index) => {
    return total + getStartGiftSearchCost(index);
  }, 0);

  const toggleKeyword = (keyword: string) => {
    setSelectedKeywords((currentKeywords) => {
      if (currentKeywords.includes(keyword)) {
        return currentKeywords.filter((currentKeyword) => {
          return currentKeyword !== keyword;
        });
      }

      return [keyword, ...currentKeywords].slice(0, EGO_GIFT_SELECTION_LIMIT);
    });
  };

  const toggleGift = (gift: EgoGiftDto) => {
    setDraftSelectedGifts((currentGifts) => {
      const isSelected = currentGifts.some((currentGift) => {
        return currentGift.id === gift.id;
      });

      if (isSelected) {
        const nextGifts = currentGifts.filter((currentGift) => {
          return currentGift.id !== gift.id;
        });
        onApply(nextGifts);
        return nextGifts;
      }

      if (!isBuildMode && currentGifts.length >= EGO_GIFT_SELECTION_LIMIT) {
        return currentGifts;
      }

      const nextGifts = [...currentGifts, gift];
      onApply(nextGifts);
      return nextGifts;
    });
  };

  if (!portalRoot) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80"
      onClick={onClose}
      onTouchMove={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onWheel={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <div
        className={`relative box-border h-[46.0625rem] overflow-hidden border border-primary-100 bg-primary-500 ${
          isBuildMode ? "w-[69.5rem]" : "w-[63.1875rem]"
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute left-[1.5625rem] top-[1.5625rem] h-[2.8125rem] w-[50rem]">
          {MODAL_KEYWORD_OPTIONS.map((keyword, index) => (
            <div
              key={keyword}
              className={`absolute top-0 ${MODAL_FILTER_POSITION_CLASSES[index]}`}
            >
              <KeywordFilterButton
                keyword={keyword}
                isSelected={selectedKeywords.includes(keyword)}
                onClick={() => toggleKeyword(keyword)}
              />
            </div>
          ))}
        </div>

        <div
          className="scrollbar-primary absolute left-[1.5625rem] top-[6.25rem] h-[38.25rem] w-[50rem] overflow-y-auto overscroll-contain"
          onWheel={(event) => event.stopPropagation()}
        >
          <div className="space-y-6">
            {groupedGifts.map(([groupName, groupGifts]) => (
              <div key={groupName}>
                <div className="relative h-[2.125rem] w-[50rem]">
                  <span className="absolute left-[0.6875rem] top-0 font-pretendard text-pc-body-lg font-bold leading-none text-primary-100">
                    {groupName}
                  </span>
                  <span className="absolute bottom-0 left-0 h-px w-[50rem] bg-primary-300" />
                </div>
                <div className="mt-2.5 grid grid-cols-[repeat(10,4.4335rem)] gap-x-2.5 gap-y-2.5">
                  {groupGifts.map((displayGift) => (
                    <EgoGiftTile
                      key={displayGift.gift.id}
                      gift={displayGift}
                      isSelected={draftSelectedGifts.some(
                        (selectedGift) =>
                          selectedGift.id === displayGift.gift.id
                      )}
                      onClick={() => toggleGift(displayGift.gift)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {groupedGifts.length === 0 && (
            <div className="py-20 text-center text-pc-body text-primary-300">
              선택한 키워드에 해당하는 기프트가 없습니다.
            </div>
          )}
        </div>

        <aside
          className={`absolute top-[1.5625rem] flex h-[42.9375rem] flex-col rounded-[2px] bg-primary-400 ${
            isBuildMode
              ? "left-[53.875rem] w-[11.75rem] p-[15px]"
              : "left-[53.875rem] w-[5.875rem] p-0.5"
          }`}
        >
          <div
            className={`grid h-[2.8125rem] w-full shrink-0 grid-cols-2 overflow-hidden rounded-[2px] bg-primary-500`}
          >
            <button
              type="button"
              onClick={() => setSortMode("keyword")}
              className={`flex h-[2.8125rem] items-center justify-center rounded-[2px] ${
                sortMode === "keyword"
                  ? "bg-primary-300"
                  : "hover:bg-primary-400"
              }`}
              title="키워드별 정렬"
            >
              <span className="relative h-[2.0625rem] w-[2.125rem]">
                <Image
                  src={getKeywordIcon("타격")}
                  alt="타격"
                  fill
                  sizes="34px"
                  className="object-contain"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSortMode("grade")}
              className={`flex h-[2.8125rem] items-center justify-center rounded-[2px] font-pretendard text-pc-body-lg font-bold leading-none ${
                sortMode === "grade"
                  ? "bg-primary-300 text-primary-100"
                  : "text-primary-200 hover:bg-primary-400"
              }`}
            >
              IV
            </button>
          </div>

          {!isBuildMode && (
            <div className="mt-[22px] flex h-8 w-full items-center">
              <Image
                src="/assets/building/star.png"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="ml-1 font-pretendard text-pc-deck-text font-bold leading-none text-primary-100">
                {totalStarlight}
              </span>
            </div>
          )}

          <div
            className={`scrollbar-primary grid flex-1 overflow-y-auto ${
              isBuildMode
                ? "mt-[22px] auto-rows-min grid-cols-2 justify-items-center gap-2 content-start"
                : "mt-[58px] grid-cols-1 justify-items-center gap-2"
            }`}
          >
            {(isBuildMode
              ? draftSelectedGifts
              : Array.from({ length: EGO_GIFT_SELECTION_LIMIT }, (_, index) =>
                  draftSelectedGifts[index] ?? null
                )
            ).map((gift, index) => {
              return gift ? (
                <SelectedGiftPreview
                  key={gift.id}
                  gift={getDisplayEgoGift(gift)}
                  onRemove={() => toggleGift(gift)}
                />
              ) : (
                <button
                  type="button"
                  key={`empty-selected-gift-${index}`}
                  className="relative h-[4.625rem] w-[4.4335rem] rounded-[1px] bg-primary-450 opacity-60 shadow-[inset_0_0_0_1px_theme(colors.primary.400)]"
                  aria-label={`${index + 1}번째 선택 슬롯 비어있음`}
                />
              );
            })}
          </div>
        </aside>

        <button
          type="button"
          onClick={onClose}
          className={`absolute top-[1.5625rem] h-[1.5625rem] w-[0.9375rem] text-pc-deck-text font-bold leading-normal text-primary-300 hover:text-primary-100 ${
            isBuildMode ? "left-[67.5625rem]" : "left-[61.0625rem]"
          }`}
          aria-label="닫기"
        >
          X
        </button>
      </div>
    </div>,
    portalRoot
  );
}

function EgoGiftTile({
  gift,
  isSelected,
  shouldHighlightSelected = true,
  onClick,
}: {
  gift: DisplayEgoGift;
  isSelected: boolean;
  shouldHighlightSelected?: boolean;
  onClick: () => void;
}) {
  const isHighlighted = isSelected && shouldHighlightSelected;

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${gift.gift.name} / ${gift.keywordLabel}`}
      className="group relative h-[4.625rem] w-[4.4335rem] rounded-[1px] text-left"
    >
      <span
        className="absolute left-[0.0585rem] top-1 h-[4.375rem] w-[4.375rem] rounded-[1px]"
        style={{
          backgroundImage: isHighlighted
            ? SELECTED_EMPTY_GIFT_BACKGROUND_IMAGE
            : EMPTY_GIFT_BACKGROUND_IMAGE,
          backgroundSize: "100% 100%",
        }}
      />
      <span className="absolute left-[0.3651rem] top-[0.568rem] h-[3.7387rem] w-[3.7387rem] rounded-[1px]">
        {gift.gift.image && (
          <Image
            src={gift.gift.image}
            alt={gift.gift.name}
            fill
            sizes="60px"
            className={`object-contain p-2 ${
              isHighlighted ? "brightness-110" : ""
            }`}
          />
        )}
      </span>
      <span
        className={`absolute left-0 top-0 h-6 w-6 font-pretendard text-pc-body-lg font-bold leading-none ${
          isHighlighted ? "text-primary-100" : "text-primary-200"
        }`}
      >
        {gift.gradeLabel}
      </span>
      <GiftKeywordMarker keyword={gift.keywordLabel} />
    </button>
  );
}

function SelectedGiftPreview({
  gift,
  onRemove,
}: {
  gift: DisplayEgoGift;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="relative h-[4.625rem] w-[4.4335rem] rounded-[1px]"
      title={gift.gift.name}
    >
      <span
        className="absolute left-[0.0585rem] top-1 h-[4.375rem] w-[4.375rem] rounded-[1px]"
        style={{
          backgroundImage: EMPTY_GIFT_BACKGROUND_IMAGE,
          backgroundSize: "100% 100%",
        }}
      />
      <span className="absolute left-[0.3651rem] top-[0.568rem] h-[3.7387rem] w-[3.7387rem] rounded-[1px]">
        {gift.gift.image && (
          <Image
            src={gift.gift.image}
            alt={gift.gift.name}
            fill
            sizes="60px"
            className="object-contain p-2 brightness-110"
          />
        )}
      </span>
      <span className="absolute left-0 top-0 h-6 w-6 font-pretendard text-pc-body-lg font-bold leading-none text-primary-100">
        {gift.gradeLabel}
      </span>
      <GiftKeywordMarker keyword={gift.keywordLabel} />
    </button>
  );
}

function GiftMarkers({ gift }: { gift: DisplayEgoGift }) {
  return (
    <>
      <span className="absolute left-0 top-0 z-20 h-6 w-6 text-left font-pretendard text-pc-body-lg font-bold leading-none text-primary-100">
        {gift.gradeLabel}
      </span>
      <GiftKeywordMarker keyword={gift.keywordLabel} />
    </>
  );
}

function GiftKeywordMarker({ keyword }: { keyword: string }) {
  if (keyword === UNIVERSAL_KEYWORD) return null;

  return (
    <span className="absolute right-0 top-0 z-20 h-6 w-6">
      <Image
        src={getKeywordIcon(keyword)}
        alt={keyword}
        fill
        sizes="24px"
        className="object-contain p-0.5"
      />
    </span>
  );
}

function KeywordFilterButton({
  keyword,
  isSelected,
  onClick,
}: {
  keyword: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const keywordIcon = getKeywordIcon(keyword);
  return (
    <button
      type="button"
      onClick={onClick}
      title={keyword}
      className={`flex h-[2.8125rem] w-[2.8125rem] items-center justify-center rounded-[2px] ${
        isSelected ? "bg-primary-300" : "bg-primary-400 hover:bg-primary-450"
      }`}
    >
      {keyword === UNIVERSAL_KEYWORD ? (
        <span
          className={`text-pc-control font-bold leading-none ${
            isSelected ? "text-primary-100" : "text-primary-200"
          }`}
        >
          범용
        </span>
      ) : (
        <span className="relative h-[2.0625rem] w-[2.125rem]">
          <Image
            src={keywordIcon}
            alt={keyword}
            fill
            sizes="34px"
            className="object-contain"
          />
        </span>
      )}
    </button>
  );
}

function getDisplayEgoGift(gift: EgoGiftDto): DisplayEgoGift {
  const tableMetadata = EGO_GIFT_TABLE_METADATA_BY_NAME[gift.name];
  const startMetadata = START_GIFT_METADATA_BY_NAME[gift.name];
  const gradeLabel =
    tableMetadata?.grade ?? getGiftGradeLabel(gift, startMetadata?.grade);
  const keywordLabel =
    tableMetadata?.keyword ??
    startMetadata?.keyword ??
    normalizeGiftKeyword(gift.keyword[0]);
  const starlight = getGiftStarlight(gift, startMetadata?.starlight);
  return {
    gift,
    gradeLabel,
    gradeValue: getGradeValue(gradeLabel),
    keywordLabel,
    starlight,
  };
}

function getGiftGradeLabel(gift: EgoGiftDto, fallbackGrade?: string) {
  const rawGrade = String(gift.grade ?? gift.tier ?? fallbackGrade ?? "Ⅱ");
  return ROMAN_GRADE_BY_VALUE[rawGrade] ?? fallbackGrade ?? "Ⅱ";
}

function getGiftStarlight(gift: EgoGiftDto, fallbackStarlight?: number) {
  const rawStarlight = gift.starlight ?? gift.cost;
  if (rawStarlight !== undefined) {
    const parsedStarlight = Number(rawStarlight);
    if (Number.isFinite(parsedStarlight)) return parsedStarlight;
  }
  return fallbackStarlight ?? 0;
}

function getGradeValue(gradeLabel: string) {
  return (GRADE_VALUE_BY_ROMAN[gradeLabel] ?? Number(gradeLabel)) || 0;
}

function normalizeGiftKeyword(keyword?: string) {
  if (!keyword || keyword === "기타") return UNIVERSAL_KEYWORD;
  return keyword;
}

function getKeywordOrder(keyword: string, selectedKeywords: string[]) {
  const selectedKeywordIndex = selectedKeywords.indexOf(keyword);
  if (selectedKeywordIndex >= 0) return selectedKeywordIndex;

  const defaultKeywordIndex = MODAL_KEYWORD_OPTIONS.indexOf(
    keyword as (typeof MODAL_KEYWORD_OPTIONS)[number]
  );
  return defaultKeywordIndex >= 0
    ? EGO_GIFT_SELECTION_LIMIT + defaultKeywordIndex
    : Number.MAX_SAFE_INTEGER;
}

function getKeywordIcon(keyword: string) {
  const keywordIndex = START_GIFT_KEYWORD_NAMES.indexOf(
    keyword as (typeof START_GIFT_KEYWORD_NAMES)[number]
  );
  if (keywordIndex >= 0) return KEYWORD_ICONS[keywordIndex];
  return GIFT_ICON;
}

function getSelectableStartGifts(gifts: EgoGiftDto[]) {
  return gifts.filter((gift) => {
    return isSelectableStartGiftSearchGift(gift);
  });
}

function isSelectableStartGiftSearchGift(gift: EgoGiftDto) {
  const metadata = EGO_GIFT_TABLE_METADATA_BY_NAME[gift.name];
  if (!metadata) return false;

  const normalizedKoreanName = normalizeGiftName(gift.name);
  const normalizedEnglishName = normalizeGiftName(gift.nameEn);

  if (normalizedKoreanName.includes("잔영")) return false;
  if (normalizedEnglishName.includes("vestige")) return false;
  if (metadata.isFusion) return false;
  if (metadata.gradeValue > 3) return false;

  return true;
}

function getStartGiftSearchCost(index: number) {
  return START_GIFT_SEARCH_COSTS[index] ?? 0;
}

function normalizeGiftName(name?: string) {
  return (name ?? "").replace(/[\s_'\-.!·]/g, "").toLowerCase();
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
          ? "border-primary-200 bg-primary-300"
          : "border-primary-450 bg-primary-400"
      }`}
    >
      <Image src={src} alt="" fill sizes="31px" className="object-cover p-px" />
    </button>
  );
}

function EmptyGift({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <GiftSlotFrame isSelected={isSelected}>
      <span className="relative z-10 h-[47px] w-[40px]">
        <Image
          src="/assets/building2/train2.png"
          alt=""
          fill
          sizes="40px"
          className={`object-contain brightness-50 ${
            isSelected
              ? "opacity-70"
              : "opacity-35 grayscale contrast-125"
          }`}
        />
      </span>
    </GiftSlotFrame>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-end pr-[33px] font-pretendard text-pc-headline font-bold leading-[45px] text-primary-300">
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
      className="box-border rounded-[1px] border border-primary-200 bg-transparent px-2.5 text-center text-pc-body leading-6 text-primary-200 active:bg-primary-200 active:text-primary-450"
    >
      {children}
    </button>
  );
}
