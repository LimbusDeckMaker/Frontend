"use client";
import { useRef, useState, useMemo, useEffect, useCallback } from "react";
import { Button, Tooltip, Spinner } from "@material-tailwind/react";
import styles from "./DeckBuildingWrap.module.css";
import DeckBuildingCard from "./DeckBuildingCard";
import DeckBuildingPassive, { PassiveData } from "./DeckBuildingPassive";
import DeckBuildingResource from "./DeckBuildingResource";
import CardModal, { SelectionData } from "./CardModal";
import defaultUrl from "./defaultUrl";
import { postDeck, getDeck } from "@/api/deckBuildingApi";
import { getSearch } from "@/api/searchApi";
import { queryClient } from "@/api/queryClient";
import {
  IdentityListInfoDto,
  EgoInfoDto,
  SearchResponse,
  SkillInfo,
} from "@/interfaces/search";
import { Input } from "@/ui/input/Input";
import { trackEvent } from "@/lib/analytics";
import { isDeckCardChanged, type DeckCardSnapshot } from "@/lib/deckEdit";

// 패시브 응답: resource/resQuantity 배열 → 첫 자원만 사용
function getFirstResource(info: SkillInfo): [string, number] {
  const [name = ""] = Array.isArray(info.resource) ? info.resource : [];
  return [name, info.resQuantity?.[0] ?? 0];
}

const RESOURCE_NAMES = ["분노", "색욕", "나태", "탐식", "우울", "오만", "질투"] as const;

function getPrimaryResource(ego: EgoInfoDto): string {
  if (ego.egoskills?.[0]?.resource) return ego.egoskills[0].resource;
  const cost = ego.cost ?? [];
  if (!cost.length) return "";
  const maxIdx = cost.reduce((mi, v, i, arr) => (v > arr[mi] ? i : mi), 0);
  return cost[maxIdx] > 0 ? RESOURCE_NAMES[maxIdx] : "";
}

export interface CardData {
  id: number;
  identityName: string;
  url: string;
  urlNormal?: string;
  afterProfileImage: string;
  ego: number[];
  useCase: "편성" | "서포트" | null;
  orderIndex: number | null;
  resources: number[];
  types: number[];
  egoResources: string[];
  sinnerName: string;
}

export interface EgoCardData {
  id: number;
  name: string;
  zoomImage: string;
  grade: string;
  cost: number[];
}
const readString = (o: Record<string, unknown>, keys: string[]): string => {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v) return v;
  }
  return "";
};

const readNumArray = (o: Record<string, unknown>, key: string): number[] => {
  const v = o[key];
  return Array.isArray(v) && v.every((n) => typeof n === "number")
    ? (v as number[])
    : [];
};

const mapSelectionToEgoCardsArray = (
  list: (SelectionData | null)[]
): EgoCardData[][] =>
  list.map((sel) =>
    (sel?.selectedEgos ?? []).map((e) => {
      const obj = e as unknown as Record<string, unknown>;
      return {
        id: e.id,
        name: readString(obj, ["name", "egoName"]),
        zoomImage: readString(obj, [
          "zoomImage",
          "afterZoomImage",
          "beforeZoomImage",
        ]),
        grade: e.grade,
        cost: readNumArray(obj, "cost"),
      };
    })
  );
export default function DeckBuildingWrap() {
  const [cards, setCards] = useState<CardData[]>(defaultUrl);
  const [egoCards, setEgoCards] = useState<EgoCardData[][]>(() =>
    Array.from({ length: 12 }, () => [])
  );
  const [searchData, setSearchData] = useState<SearchResponse | null>(null);
  const [uuid, setUuid] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [modalSelection, setModalSelection] = useState<SelectionData>({
    selectedIdentity: null,
    selectedEgos: [],
    useCase: null,
    orderIndex: null,
  });
  const [selectionArray, setSelectionArray] = useState<
    (SelectionData | null)[]
  >(() => Array(12).fill(null));
  const [isLoadingDeck, setIsLoadingDeck] = useState(false);
  const [isPostingDeck, setIsPostingDeck] = useState(false);
  /** 카드 창을 연 시점의 선택 — 실제로 바뀌었는지 비교 */
  const openedCardRef = useRef<DeckCardSnapshot | null>(null);
  const hasEditedRef = useRef(false);
  /** 마지막으로 생성한 편성코드 */
  const generatedCodeRef = useRef("");

  useEffect(() => {
    setEgoCards(mapSelectionToEgoCardsArray(selectionArray));
  }, [selectionArray]);

  // 편성 PASSIVE
  const lineupSelections: PassiveData[][] = useMemo(() => {
    return [0, 1].map((levelIdx) => {
      const raw = selectionArray
        .filter(
          (sel): sel is SelectionData => sel !== null && sel.useCase === "편성"
        )
        .flatMap((sel) => {
          const infos =
            sel.selectedIdentity?.identitySkillLevelInfos?.[levelIdx]
              ?.identitySkillInfos ?? [];

          return infos
            .filter((info) => info.skillType === "PASSIVE")
            .map((info): PassiveData => {
              const [resName, possNum] = getFirstResource(info);

              return {
                sinnerName: sel.selectedIdentity?.sinnerName ?? "",
                skillName: info.skillName,
                resource: resName,
                resourceNum: possNum,
                activeCond: info.activeCond ?? "",
                effect: info.effect,
                skillType: info.skillType,
              };
            })
            .filter((p) => p.resource || p.activeCond);
        });

      return raw;
    });
  }, [selectionArray]);

  // 서포트 PASSIVE
  const supportSelections: PassiveData[][] = useMemo(() => {
    return [0, 1].map((levelIdx) => {
      const raw = selectionArray
        .filter(
          (sel): sel is SelectionData =>
            sel !== null && sel.useCase === "서포트"
        )
        .flatMap((sel) => {
          const infos =
            sel.selectedIdentity?.identitySkillLevelInfos?.[levelIdx]
              ?.identitySkillInfos ?? [];

          return infos
            .filter((info) => info.skillType === "SUPPORT_PASSIVE")
            .map((info): PassiveData => {
              const [resName, possNum] = getFirstResource(info);

              return {
                sinnerName: sel.selectedIdentity?.sinnerName ?? "",
                skillName: info.skillName,
                resource: resName,
                resourceNum: possNum,
                activeCond: info.activeCond ?? "",
                effect: info.effect,
                skillType: info.skillType,
              };
            })
            .filter((p) => p.resource || p.activeCond);
        });

      return raw;
    });
  }, [selectionArray]);

  // 드래그 스크롤용
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  // 마우스 누름
  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    isDownRef.current = true;
    setIsDragging(true);
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  // 마우스 떼거나 떠나면
  const onMouseUpOrLeave = () => {
    isDownRef.current = false;
    setIsDragging(false);
  };

  // 마우스 이동
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!isDownRef.current || !el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - startXRef.current;
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  // cards.map(...) 대신 재사용할 렌더 함수
  const renderCard = useCallback(
    (card: CardData, idx: number) => (
      <DeckBuildingCard
        key={`${card.id}-${idx}`}
        url={card.urlNormal ?? card.url}
        identityName={card.identityName}
        useCase={card.useCase}
        egoResources={card.egoResources}
        index={idx}
        onClick={
          !isModalOpen
            ? async () => {
              const data = await queryClient.fetchQuery<SearchResponse>({
                queryKey: ["search", idx + 1],
                queryFn: () => getSearch(idx + 1),
              });
              setSearchData(data);
              setSelectedIdx(idx);

              const selId =
                data.identityListInfoDto.find(
                  (i: IdentityListInfoDto) => i.identityId === card.id
                ) || null;
              const selEgos = Array.from(
                new Map(
                  data.egoListInfoDto
                    .filter((e: EgoInfoDto) => card.ego.includes(e.id))
                    .map((e: EgoInfoDto) => [e.id, e] as [number, EgoInfoDto])
                ).values()
              );

              openedCardRef.current = {
                identityId: selId?.identityId,
                egoIds: selEgos.map((e) => e.id),
                useCase: card.useCase,
              };

              setModalSelection({
                selectedIdentity: selId,
                selectedEgos: selEgos,
                useCase: card.useCase === null ? null : card.useCase,
                orderIndex: card.orderIndex,
              });

              setIsModalOpen(true);
            }
            : undefined
        }
      />
    ),
    [isModalOpen]
  );

  // 한 번만 만들어 재사용
  const cardItems = useMemo(() => cards.map(renderCard), [cards, renderCard]);

  useEffect(() => {
    const fetchDeck = async () => {
      setIsLoadingDeck(true);
      try {
        let storedUuid = localStorage.getItem("deckUuid");
        // deckUuid가 없으면 한 번 생성
        if (!storedUuid) {
          const payload = {
            name: "초기 덱",
            deckList: [
              {
                name: "초기 덱",
                identityList: defaultUrl.map((c) => c.id),
                egoList: defaultUrl.flatMap((c) => c.ego),
              },
            ],
          };
          const created = await postDeck(payload);
          if (created?.uuid) {
            localStorage.setItem("deckUuid", created.uuid);
            storedUuid = created.uuid;
          }
          if (!storedUuid) {
            return;
          }
        }

        const res = await getDeck(storedUuid);
        const {
          identityListInfoDto,
          egoListInfoDto,
        }: {
          identityListInfoDto: IdentityListInfoDto[];
          egoListInfoDto: EgoInfoDto[];
        } = res.deckList[0];
        const gradeOrder = ["ZAYIN", "TETH", "HE", "WAW", "ALEPH"] as const;
        const loadedCards: CardData[] = identityListInfoDto.map(
          (identity, idx): CardData => {
            const matchedEgos = egoListInfoDto.filter(
              (e) => e.character === identity.sinnerName
            );

            const egoResources = gradeOrder.map((grade) => {
              const egoForGrade = matchedEgos.find((e) => e.grade === grade);
              return egoForGrade ? getPrimaryResource(egoForGrade) : "";
            });
            return {
              id: identity.identityId,
              identityName: identity.identityName,
              afterProfileImage: identity.afterProfileImage,
              url: identity.afterZoomImage ?? identity.beforeZoomImage,
              ego: matchedEgos.map((e) => e.id),
              useCase: "편성",
              orderIndex: idx,
              resources: identity.resources,
              types: identity.types,
              egoResources,
              sinnerName: identity.sinnerName,
            };
          }
        );

        setCards(loadedCards);

        const selectionArray: SelectionData[] = identityListInfoDto.map(
          (identity, i): SelectionData => {
            const slotEgos = Array.from(
              new Map(
                egoListInfoDto
                  .filter((e) => e.character === identity.sinnerName)
                  .map((e) => [e.id, e] as [number, EgoInfoDto])
              ).values()
            ).slice(0, 4);
            return {
              selectedIdentity: identity,
              selectedEgos: slotEgos,
              useCase: "편성",
              orderIndex: i,
            };
          }
        );

        setSelectionArray(selectionArray);
      } catch (err) {
        console.error("GET /deck 실패:", err);
      } finally {
        setIsLoadingDeck(false);
      }
    };

    fetchDeck();
  }, []);

  const handleExtract = async () => {
    setIsPostingDeck(true);
    try {
      const payload = {
        name: "테스트",
        deckList: [
          {
            name: "테스트",
            identityList: cards.map((card) => card.id),
            egoList: cards.flatMap((card) => card.ego),
          },
        ],
      };

      const res = await postDeck(payload);
      if (res.uuid) {
        localStorage.setItem("deckUuid", res.uuid);
      }
      if (res.limbusDeckKeyList?.length) {
        setUuid(res.limbusDeckKeyList[0]);
        generatedCodeRef.current = res.limbusDeckKeyList[0];
        trackEvent("deck_code_create", {
          member_count: cards.filter((card) => card.useCase === "편성").length,
        });
      } else {
        trackEvent("action_error", { action_name: "deck_code_create" });
      }
    } catch (err) {
      console.error(err);
      trackEvent("action_error", { action_name: "deck_code_create" });
    } finally {
      setIsPostingDeck(false);
    }
  };

  const handleCopy = async () => {
    if (!uuid) return;
    let isCopySucceeded = true;
    try {
      await navigator.clipboard.writeText(uuid);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = uuid;
      document.body.appendChild(ta);
      ta.select();
      isCopySucceeded = document.execCommand("copy");
      document.body.removeChild(ta);
    }
    if (isCopySucceeded && uuid === generatedCodeRef.current) {
      trackEvent("deck_code_copy");
    }
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col">
      <div className="flex  w-full">
        <span className="text-3xl lg:text-4xl whitespace-nowrap hidden lg:block pr-2">
          덱 빌딩
        </span>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
          {/* Input */}
          <div className="w-full md:w-auto">
            <Input
              value={uuid}
              type="search"
              onChange={(e) => setUuid(e.currentTarget.value)}
              radius="round"
              bgColor="light"
              className="!h-8 md:!h-10 w-full min-w-[100px] md:min-w-[200px] text-base placeholder:text-primary-100 text-primary-100"
            />
          </div>

          {/* Buttons (xs: 한 줄에 2개, sm+: 우측에 가로 배치) */}
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="flex-1 sm:flex-none">
              <Tooltip
                className="bg-primary-500 text-primary-100 text-xs"
                content={<span>편성코드 추출</span>}
              >
                <Button
                  onClick={handleExtract}
                  className="w-full sm:w-auto h-8 md:h-10 self-center flex items-center justify-center
            bg-primary-400 text-primary-200 px-2 sm:px-4 md:px-6 !py-0 hover:bg-primary-300 rounded-2xl"
                >
                  {isPostingDeck ? (
                    <Spinner className="w-5 h-5 text-white" />
                  ) : (
                    <span className="text-base md:text-lg">코드 생성</span>
                  )}
                </Button>
              </Tooltip>
            </div>

            <div className="flex-1 sm:flex-none">
              <Tooltip
                className="bg-primary-500 text-primary-100 text-xs"
                content={<span>편성코드 복사 완료!</span>}
                open={isCopied}
              >
                <Button
                  onClick={handleCopy}
                  disabled={!uuid}
                  className="w-full sm:w-auto h-8 md:h-10 self-center flex items-center justify-center
            bg-primary-400 text-primary-200 px-2 sm:px-4 md:px-6 !py-0 hover:bg-primary-300 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-base md:text-lg">코드 복사</span>
                </Button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
      <div className="font-sans text-primary-200 text-xs sm:text-sm mt-2 flex flex-col gap-1 self-end text-right">
        ※서포트, 미사용 수감자는 죄악 자원, 공격 유형 표기에 포함되지 않습니다.
        <br />
        ※버튼 클릭 후 수감자를 선택하여 편성을 진행하세요.
      </div>

      {isLoadingDeck ? (
        <div className="flex justify-center items-center h-64">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : (
        <div>
          {" "}
          <div className="grid grid-cols-2 grid-rows-6 gap-4 pt-2 sm:hidden">
            {cardItems}
          </div>
          <div
            ref={scrollRef}
            className={`hidden sm:block ${styles.scrollXTouch} ${isDragging ? styles.dragging : ""
              }`}
            onMouseDown={(e) => {
              if (!isModalOpen) onMouseDown(e);
            }}
            onMouseLeave={() => {
              if (!isModalOpen) onMouseUpOrLeave();
            }}
            onMouseUp={() => {
              if (!isModalOpen) onMouseUpOrLeave();
            }}
            onMouseMove={(e) => {
              if (!isModalOpen) onMouseMove(e);
            }}
          >
            <div className="grid grid-cols-6 grid-rows-2 w-max gap-4 pt-2 mx-auto">
              {cardItems}
            </div>
          </div>
          {isModalOpen && selectedIdx !== null && searchData && (
            <CardModal
              searchData={searchData}
              initialSelection={modalSelection}
              idx={selectedIdx}
              onSelectionChange={(data) => {
                setModalSelection((prev) => ({
                  ...prev,
                  selectedIdentity: data.selectedIdentity,
                  selectedEgos: data.selectedEgos,
                }));
              }}
              onClose={(identityId, imgUrl, useCase, orderIndex) => {
                setIsModalOpen(false);
                if (!identityId) return;

                if (
                  !hasEditedRef.current &&
                  isDeckCardChanged(openedCardRef.current, {
                    identityId,
                    egoIds: modalSelection.selectedEgos.map((e) => e.id),
                    useCase,
                  })
                ) {
                  hasEditedRef.current = true;
                  trackEvent("deck_edit_start");
                }

                // 카드 정보 반영
                setCards((prev) => {
                  const next = [...prev];
                  next[selectedIdx] = {
                    id: identityId,
                    identityName:
                      modalSelection.selectedIdentity?.identityName ?? "",
                    afterProfileImage:
                      modalSelection.selectedIdentity?.afterProfileImage ?? "",
                    url: imgUrl,
                    ego: modalSelection.selectedEgos.map((e) => e.id),
                    useCase,
                    orderIndex,
                    resources: modalSelection.selectedIdentity?.resources ?? [],
                    types: modalSelection.selectedIdentity?.types ?? [],
                    egoResources: ["ZAYIN", "TETH", "HE", "WAW", "ALEPH"].map(
                      (grade) => {
                        const ego = modalSelection.selectedEgos.find(
                          (e) => e.grade === grade
                        );
                        return ego ? getPrimaryResource(ego) : "";
                      }
                    ),
                    sinnerName:
                      modalSelection.selectedIdentity?.sinnerName ?? "",
                  };
                  return next;
                });

                // 선택값 배열에도 저장
                const finalSelection: SelectionData = {
                  selectedIdentity: modalSelection.selectedIdentity,
                  selectedEgos: modalSelection.selectedEgos,
                  useCase,
                  orderIndex,
                };
                setSelectionArray((prev) => {
                  const next = [...prev];
                  next[selectedIdx] = finalSelection;
                  return next;
                });
              }}
            />
          )}
        </div>
      )}

      <div className="flex flex-col my-12 gap-10">
        <DeckBuildingResource cards={cards} egoCards={egoCards} />
        <div className="flex flex-col gap-2">
          <div className="text-primary-300 text-right">
            ※패시브 클릭 시 상세정보를 확인할 수 있습니다.
          </div>
          <DeckBuildingPassive
            supportPassives={supportSelections}
            passives={lineupSelections}
            cards={cards}
          />
        </div>
      </div>
    </div>
  );
}
