"use client";
import { useRef, useState, useMemo, useEffect } from "react";
import { Button, Input, Tooltip, Spinner } from "@material-tailwind/react";
import styles from "./DeckBuildingWrap.module.css";
import DeckBuildingCard from "./DeckBuildingCard";
import DeckBuildingPassive, { PassiveData } from "./DeckBuildingPassive";
import DeckBuildingResource from "./DeckBuildingResource";
import CardModal, { SelectionData } from "./CardModal";
// import defaultUrl from "./defaultUrl.json";
import defaultUrl from "./defaultUrl";
import { postDeck, getDeck } from "@/api/deckBuilding.api";
import { getSearch } from "@/api/search.api";
import {
  IdentityListInfoDto,
  EgoInfoDto,
  SearchResponse,
} from "@/interfaces/search";

export interface CardData {
  id: number;
  identityName: string;
  url: string;
  ego: number[];
  useCase: "편성" | "서포트" | null;
  orderIndex: number | null;
  resources: number[];
  types: number[];
  egoResources: string[];
}

export default function DeckBuildingWrap() {
  const [cards, setCards] = useState<CardData[]>(defaultUrl);
  const [searchData, setSearchData] = useState<SearchResponse | null>(null);
  const [uuid, setUuid] = useState("");
  const [openModal, setOpenModal] = useState(false);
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

  const supportSelections: PassiveData[] = useMemo(() => {
    const raw = selectionArray
      .filter(
        (sel): sel is SelectionData => sel !== null && sel.useCase === "서포트"
      )
      .flatMap((sel) => sel.selectedIdentity?.identitySkillLevelInfos ?? [])
      .flatMap((lvl) => lvl.identitySkillInfos)
      .filter((info) => info.skillType === "SUPPORT_PASSIVE")
      .map((info): PassiveData => {
        const [resName, possNum] = Object.entries(
          info.resource as Record<string, number>
        )[0];
        return {
          skillName: info.skillName,
          resource: resName,
          resourceNum: possNum,
          activeCond: info.activeCond ?? "",
          effect: info.effect,
          skillType: info.skillType,
        };
      });

    return raw.filter(
      (v, i, a) => a.findIndex((t) => t.skillName === v.skillName) === i
    );
  }, [selectionArray]);

  // 드래그 스크롤용
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  // 마우스 누름
  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    isDownRef.current = true;
    setDragging(true);
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  // 마우스 떼거나 떠나면
  const onMouseUpOrLeave = () => {
    isDownRef.current = false;
    setDragging(false);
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

  useEffect(() => {
    const fetchDeck = async () => {
      const storedUuid = localStorage.getItem("deckUuid");
      if (!storedUuid) return;

      setIsLoadingDeck(true);
      try {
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
              return egoForGrade?.egoskills?.[0]?.resource ?? "";
            });
            return {
              id: identity.identityId,
              identityName: identity.identityName,
              url: identity.afterZoomImage ?? identity.beforeZoomImage,
              ego: matchedEgos.map((e) => e.id),
              useCase: "편성",
              orderIndex: idx,
              resources: identity.resources,
              types: identity.types,
              egoResources,
            };
          }
        );

        setCards(loadedCards);

        const selectionArray: SelectionData[] = loadedCards.map(
          (_, i): SelectionData => ({
            selectedIdentity: identityListInfoDto[i],
            selectedEgos: [egoListInfoDto[i]],
            useCase: "편성",
            orderIndex: i,
          })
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
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsPostingDeck(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between w-full">
        <span className="text-3xl lg:text-4xl whitespace-nowrap hidden lg:block pr-2">
          덱 빌딩
        </span>
        <div className="flex gap-2">
          <Tooltip
            className="bg-primary-500 text-primary-100 text-xs"
            content={<span>편성코드 추출</span>}
          >
            <Button
              className="min-w-[60px] flex items-center justify-center gap-2 bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white hover:bg-primary-300 rounded"
              placeholder={undefined}
              onClick={handleExtract}
            >
              {isPostingDeck ? (
                <Spinner className="w-5 h-5 text-white" />
              ) : (
                <span className="pt-1 whitespace-nowrap">추출</span>
              )}
            </Button>
          </Tooltip>

          <div className="relative flex w-full gap-2 md:w-max">
            <Input
              value={uuid}
              type="search"
              onChange={(e) => setUuid(e.currentTarget.value)}
              placeholder="id 검색"
              className="!border-none placeholder:text-primary-100 text-white focus:!border-primary-300 !focus:ring-0 !focus:outline-none !focus:ring-0 !focus:ring-offset-0 !focus:ring-offset-transparent !focus:border-transparent !focus:ring-transparent"
              containerProps={{
                className:
                  "min-w-[100px] md:min-w-[200px] !bg-primary-400 !rounded-full !pt-1 !h-8 md:!h-10",
              }}
              labelProps={{
                className: "before:content-none after:content-none",
              }}
              crossOrigin={undefined}
            />
          </div>
        </div>
      </div>
      {isLoadingDeck ? (
        <div className="flex justify-center items-center h-64">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : (
        <div
          ref={scrollRef}
          className={`${styles.scrollXTouch} ${
            dragging ? styles.dragging : ""
          }`}
          onMouseDown={(e) => {
            if (!openModal) onMouseDown(e);
          }}
          onMouseLeave={() => {
            if (!openModal) onMouseUpOrLeave();
          }}
          onMouseUp={() => {
            if (!openModal) onMouseUpOrLeave();
          }}
          onMouseMove={(e) => {
            if (!openModal) onMouseMove(e);
          }}
        >
          <div className="grid w-max grid-cols-6 grid-rows-2 gap-4 pt-2 mx-auto">
            {cards.map((card, idx) => (
              <DeckBuildingCard
                key={`${card.id}-${idx}`}
                url={card.url}
                identityName={card.identityName}
                useCase={card.useCase}
                egoResources={card.egoResources}
                index={idx}
                onClick={
                  !openModal
                    ? async () => {
                        const data = await getSearch(idx + 1);
                        setSearchData(data);
                        setSelectedIdx(idx);
                        const card = cards[idx];
                        const selId =
                          data.identityListInfoDto.find(
                            (i: IdentityListInfoDto) => i.identityId === card.id
                          ) || null;
                        const selEgos = data.egoListInfoDto.filter(
                          (e: EgoInfoDto) => card.ego.includes(e.id)
                        );
                        setModalSelection({
                          selectedIdentity: selId,
                          selectedEgos: selEgos,
                          useCase: card.useCase === null ? null : card.useCase,
                          orderIndex: card.orderIndex,
                        });

                        setOpenModal(true);
                      }
                    : undefined
                }
              />
            ))}
            {openModal &&
              selectedIdx !== null &&
              searchData &&
              (() => {
                return (
                  <CardModal
                    searchData={searchData}
                    onSelectionChange={(data) => {
                      // 1) 저장
                      setModalSelection((prev) => ({
                        ...prev,
                        selectedIdentity: data.selectedIdentity,
                        selectedEgos: data.selectedEgos,
                      }));
                    }}
                    initialSelection={modalSelection}
                    onClose={(identityId, imgUrl, useCase, orderIndex) => {
                      setOpenModal(false);
                      if (!identityId) return;
                      setCards((prev) => {
                        const next = [...prev];
                        next[selectedIdx!] = {
                          id: identityId,
                          identityName:
                            modalSelection.selectedIdentity?.identityName ?? "",
                          url: imgUrl,
                          ego: modalSelection.selectedEgos.map((e) => e.id),
                          useCase,
                          orderIndex,
                          resources:
                            modalSelection.selectedIdentity?.resources ?? [],

                          types: modalSelection.selectedIdentity?.types ?? [],
                          egoResources: [
                            "ZAYIN",
                            "TETH",
                            "HE",
                            "WAW",
                            "ALEPH",
                          ].map((grade) => {
                            const ego = modalSelection.selectedEgos.find(
                              (e) => e.grade === grade
                            );
                            return ego ? ego.egoskills[0].resource : "";
                          }),
                        };
                        return next;
                      });

                      const finalSelection: SelectionData = {
                        selectedIdentity: modalSelection.selectedIdentity,
                        selectedEgos: modalSelection.selectedEgos,
                        useCase,
                        orderIndex,
                      };
                      if (selectedIdx != null) {
                        setSelectionArray((prev) => {
                          const next = [...prev];
                          next[selectedIdx] = finalSelection;
                          return next;
                        });
                      }
                    }}
                    idx={selectedIdx!}
                  />
                );
              })()}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-1/2">
          <DeckBuildingPassive passives={supportSelections} cards={cards} />
        </div>
        <div className="w-full md:w-1/2">
          <DeckBuildingResource cards={cards} />
        </div>
      </div>
    </div>
  );
}
