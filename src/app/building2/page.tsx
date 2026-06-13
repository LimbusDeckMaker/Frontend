"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { getDeck, postDeck } from "@/api/deckBuilding.api";
import defaultUrl from "@/components/building/defaultUrl";
import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";

const resourceItems = [
  { name: "분노", icon: "/assets/resource/Wrath.webp" },
  { name: "색욕", icon: "/assets/resource/Lust.webp" },
  { name: "나태", icon: "/assets/resource/Sloth.webp" },
  { name: "탐식", icon: "/assets/resource/Gluttony.webp" },
  { name: "우울", icon: "/assets/resource/Gloom.webp" },
  { name: "오만", icon: "/assets/resource/Pride.webp" },
  { name: "질투", icon: "/assets/resource/Envy.webp" },
] as const;

const attackItems = [
  { name: "참격", icon: "/assets/attackType/infoAttackType/slash_small.webp" },
  { name: "관통", icon: "/assets/attackType/infoAttackType/pierce_small.webp" },
  { name: "타격", icon: "/assets/attackType/infoAttackType/blunt_small.webp" },
] as const;

const sinnerFallbacks = [
  "/assets/profile/이상.webp",
  "/assets/profile/파우스트.webp",
  "/assets/profile/돈키호테.webp",
  "/assets/profile/료슈.webp",
  "/assets/profile/뫼르소.webp",
  "/assets/profile/홍루.webp",
  "/assets/profile/히스클리프.webp",
  "/assets/profile/이스마엘.webp",
  "/assets/profile/로쟈.webp",
  "/assets/profile/싱클레어.webp",
  "/assets/profile/오티스.webp",
  "/assets/profile/그레고르.webp",
];

const blessingSource = [
  {
    name: "시작의 별",
    cost: 10,
    effects: [
      "시작 코스트 +150/250/250",
      "테마팩 목록 +1",
      "상점 기프트 목록 +1",
      "상점 일반 새로고침 1/1/2회 무료",
    ],
  },
  {
    name: "쌓여가는 별무리",
    cost: 10,
    effects: [
      "층 이동 시, 보유 코스트 10/20/30% 증가 (최대 100/125/150)",
      "E.G.O 기프트 판매 시, 판매 비용 50/75/100% 증가 (상점별 1회)",
    ],
  },
  {
    name: "성간여행",
    cost: 20,
    effects: [
      "테마팩 목록 +1",
      "테마팩 새로고침 횟수 +2/3/4",
      "기록 없는 테마팩 선택 시, 모든 인격 레벨 +3 (최대 9)",
      "기록 없는 테마팩 전투(5층 이하)에서 합 위력 증가 0/1/2 얻음",
      "테마팩 도감의 테마팩이 45개 이상 해금되어 있으면, 합 위력 증가 0/1/2 얻음",
    ],
  },
  {
    name: "쏟아지는 유성우",
    cost: 20,
    effects: [
      "시작 코스트 +400/500/700",
      "시작 기프트 수 +1",
      "전투 보상 카드에서 별빛 선택 시, 코스트 +0/75/150",
    ],
  },
  {
    name: "쌍성계 상점",
    cost: 30,
    effects: [
      "상점 기프트 목록 +1",
      "전투 승리 시 획득 코스트 +20/30/40%",
      "상점의 고등급 기프트 등장 확률 상승",
      "상점 입장 시, 보유한 기프트 등급 합계만큼 코스트 획득 (최대 0/75/150)",
    ],
  },
  {
    name: "위성계 상점",
    cost: 30,
    effects: [
      "상점 키워드 새로고침 1/1/2회 무료",
      "1층 입장 시, 무작위 1등급 기프트 1/2/3개 획득",
      "강화 상점 등장 확률 +0/10/25%",
    ],
  },
  {
    name: "성운의 총애",
    cost: 40,
    effects: [
      "1/1/1&6층 입장 시, 인격 레벨 +3",
      "층 클리어 시, 인격 레벨 +1 (최대 5/9/9)",
    ],
  },
  {
    name: "별빛의 인도",
    cost: 40,
    effects: [
      "속도 최댓값 +2/3/3",
      "합 위력 증가 1/2/2 얻음",
      "피해량 증가 1/1/2 얻음",
      "보호 1/1/2 얻음",
    ],
  },
  {
    name: "우연한 혜성",
    cost: 50,
    effects: [
      "상점 입장 시, 무작위 합성·판매용 기프트 1개 획득",
      "5층 이하: 1~3/1~3/2~3등급",
      "6층 이상: 1~3/2~3/3~4등급",
      "3/3&5/3&5&7층 입장 시, X/선택한 키워드의/선택한 키워드의 무작위 3/3/4등급 기프트 1개 획득",
      "E.G.O 기프트 합성 시, 합성 결과물(3등급 이상)의 등급보다 두/두/한 단계 낮은 무작위 E.G.O 기프트를 추가로 획득 (상점별 1회)",
    ],
  },
  {
    name: "완전한 가능성",
    cost: 60,
    effects: [
      "테마팩 등장 수 +1",
      "입장 시, 선택 가능한 E.G.O 기프트 수 +1",
      "입장 시, 선택한 키워드의 무작위 3등급 E.G.O 기프트 중 1/2/3개 선택하여 획득",
      "입장 시, 어두운 잔영/, 아스라한 잔영/, 빛나는 잔영 각각 1개 획득",
    ],
  },
];

const keywordIcons = [
  "/assets/resource/Wrath.webp",
  "/assets/resource/Lust.webp",
  "/assets/resource/Sloth.webp",
  "/assets/resource/Gluttony.webp",
  "/assets/resource/Gloom.webp",
  "/assets/resource/Pride.webp",
  "/assets/resource/Envy.webp",
];

const giftIcon = "/assets/keyword/가호.webp";
const filledPack = "/assets/drive/sinners/Gregor/Lobotomy E.G.O Lamp/1121404.png";
const emptyPack = "/assets/drive/sinners/Gregor/LCB Sinner/1120104.png";
const cardKeywordIcons = [
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
];

type DeckSlot = {
  id: number;
  identityName: string;
  url: string;
  urlNormal?: string;
  afterProfileImage?: string;
  ego: number[];
  useCase: "편성" | "서포트" | null;
  orderIndex: number | null;
  resources: number[];
  types: number[];
  sinnerName: string;
};

type BlessingState = "inactive" | "selected" | "plus" | "double";

function blessingStateWeight(state: BlessingState) {
  if (state === "inactive") return 0;
  if (state === "selected") return 1;
  if (state === "plus") return 2;
  return 3;
}

function formatBlessingState(state: BlessingState) {
  if (state === "inactive") return "비활성";
  if (state === "selected") return "일반 선택";
  if (state === "plus") return "+";
  return "++";
}

const toDeckSlot = (identity: IdentityListInfoDto, egos: EgoInfoDto[], index: number): DeckSlot => ({
  id: identity.identityId,
  identityName: identity.identityName,
  url: identity.afterZoomImage ?? identity.beforeZoomImage,
  afterProfileImage: identity.afterProfileImage,
  ego: egos.map((ego) => ego.id),
  useCase: "편성",
  orderIndex: index,
  resources: identity.resources ?? [],
  types: identity.types ?? [],
  sinnerName: identity.sinnerName,
});

export default function Build2Page() {
  const [cards, setCards] = useState<DeckSlot[]>(defaultUrl as DeckSlot[]);
  const [deckCode, setDeckCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPostingDeck, setIsPostingDeck] = useState(false);
  const [isLoadingDeck, setIsLoadingDeck] = useState(false);
  const [showBlessingDetails, setShowBlessingDetails] = useState(false);
  const [blessingLevels, setBlessingLevels] = useState<BlessingState[]>(
    () => blessingSource.map((): BlessingState => "inactive")
  );

  useEffect(() => {
    const storedUuid = localStorage.getItem("deckUuid");
    if (!storedUuid) return;

    const fetchDeck = async () => {
      setIsLoadingDeck(true);
      try {
        const res = await getDeck(storedUuid);
        const deck = res.deckList?.[0];
        const identities = deck?.identityListInfoDto ?? [];
        const egos = deck?.egoListInfoDto ?? [];
        if (!identities.length) return;

        setCards(
          identities.map((identity: IdentityListInfoDto, index: number) =>
            toDeckSlot(
              identity,
              egos.filter((ego: EgoInfoDto) => ego.character === identity.sinnerName),
              index
            )
          )
        );
      } catch (error) {
        console.error("GET /deck 실패:", error);
      } finally {
        setIsLoadingDeck(false);
      }
    };

    fetchDeck();
  }, []);

  const activeCards = useMemo(
    () => cards.filter((card) => card.useCase === "편성"),
    [cards]
  );

  const resourceCounts = useMemo(
    () =>
      resourceItems.map((_, index) =>
        activeCards.reduce((sum, card) => sum + (card.resources?.[index] ?? 0), 0)
      ),
    [activeCards]
  );

  const attackCounts = useMemo(
    () =>
      attackItems.map((_, index) =>
        activeCards.reduce((sum, card) => sum + (card.types?.[index] ?? 0), 0)
      ),
    [activeCards]
  );

  const starTotal = useMemo(
    () =>
      blessingSource.reduce(
        (sum, blessing, index) =>
          sum + blessing.cost * blessingStateWeight(blessingLevels[index]),
        0
      ),
    [blessingLevels]
  );

  const handleExtract = async () => {
    setIsPostingDeck(true);
    try {
      const res = await postDeck({
        name: "덱 빌드",
        deckList: [
          {
            name: "덱 빌드",
            identityList: cards.map((card) => card.id),
            egoList: cards.flatMap((card) => card.ego),
          },
        ],
      });

      if (res.uuid) localStorage.setItem("deckUuid", res.uuid);
      if (res.limbusDeckKeyList?.length) setDeckCode(res.limbusDeckKeyList[0]);
    } catch (error) {
      console.error("POST /deck 실패:", error);
    } finally {
      setIsPostingDeck(false);
    }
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
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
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
      return Array.from({ length: blessingSource.length }, () => nextState);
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
              {copied ? "복사 완료" : "코드 복사"}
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
        showDetails={showBlessingDetails}
        starTotal={starTotal}
        onToggleDetails={() => setShowBlessingDetails((value) => !value)}
        onSetLevel={setBlessing}
        onSetAll={setAllBlessings}
      />
      <GiftRows />
      <PackGrid />
    </main>
  );
}

function DeckNamePanel() {
  return (
    <section className="mt-[50px] min-h-52 rounded-[1px] bg-[#170c0a] px-[26px] pb-[24px] pt-[26px]">
      <div className="flex items-start justify-between gap-8">
        <div className="min-w-0 flex-1 text-3xl font-bold leading-[38px]">
          <span className="text-[#6d421a]">덱 제목을 입력해 주세요.</span>
          <span className="text-[#996633]">
            {" "}
            진동출혈자세가무너졌나스텔레토추뎀
          </span>
        </div>
        <button
          type="button"
          aria-label="키워드 이모지"
          className="mt-[2px] h-8 w-9 rounded-[1px] bg-[#3a2716] text-[#996633]"
        >
          □
        </button>
      </div>
      <p className="mt-[36px] w-full text-xl font-normal leading-[27px]">
        <span className="text-[#996633]">
          덱 운영과 관련한 팁 또는 메모를 작성해 주세요. 생략 가능하며,
          텍스트가 3줄을 넘어가면 저장창에서 ‘...더보기’를 통해 접고 펼 수
          있습니다.{" "}
        </span>
        <span className="text-[#ffd7ac]">
          텍스트 컬러. 위 ㄴ문구는 그대로 생략없이 이용해 주시면 됩니다. 텍스트
          크기와 백이 어두운 점을 감안하여 톤을 지정하였습니다. 혹시 눈
          아프거나 하시면 다른 색조합 해보겠습니다. 알려주세요. 텍스트 길어지면
          여기서 글자수컷+더보기(끝에 고정) 표기. 여백 최소 30
        </span>
      </p>
    </section>
  );
}

function SinnerStrip({ cards, isLoading }: { cards: DeckSlot[]; isLoading: boolean }) {
  return (
    <section className="mt-[50px]">
      <div className="grid h-96 grid-cols-12">
          {cards.slice(0, 12).map((card, index) => {
            const isUsed = card.useCase !== null;
            const accent = index === 7 || index === 8 || index === 9;
            const accentClass = accent ? "bg-[#00c7d8]" : "bg-[#f59e0b]";
            const accentText = !isUsed
              ? "text-[#6d421a]"
              : accent
                ? "text-[#00c7d8]"
                : "text-[#f59e0b]";
            const imageSrc = getCardImage(card, index, isUsed);
            const cardResources = card.resources
              .map((value, resourceIndex) => ({ value, resource: resourceItems[resourceIndex] }))
              .filter((item) => item.value > 0)
              .slice(0, 3);
            const resources = cardResources.length
              ? cardResources
              : resourceItems.slice(0, 3).map((resource) => ({ value: 0, resource }));

            return (
              <article key={`${card.id}-${index}`} className="isolate relative h-96 w-24 overflow-visible">
                <div
                  className={`absolute left-0 top-[11.50px] z-10 h-[368.5px] w-24 ${accentClass}`}
                  style={{ clipPath: "polygon(0 21.58px, 100% 0, 100% 361.85px, 0 100%)" }}
                />
                <div
                  className="absolute left-0 top-[13.23px] z-20 h-[364.77px] w-24 bg-zinc-300"
                  style={{ clipPath: "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)" }}
                />
                <div
                  className="absolute left-0 top-[13.23px] z-30 h-[364.77px] w-24 overflow-hidden"
                  style={{ clipPath: "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)" }}
                >
                  <Image
                    src={imageSrc}
                    alt={card.identityName || `수감자 ${index + 1}`}
                    width={716}
                    height={402}
                    sizes="716px"
                    className={`absolute left-[-353px] top-[-13.23px] h-96 w-[716px] max-w-none object-cover ${isUsed ? "" : "grayscale opacity-45"}`}
                  />
                  <div className="absolute left-[-353px] top-[-13.23px] h-96 w-[716px] bg-gradient-to-b from-black/0 from-[25%] via-black/50 via-[55%] to-black to-[75%]" />
                </div>
                <div
                  className="absolute left-[-4px] top-[-4px] z-20 h-9 w-28 bg-zinc-300"
                  style={{ clipPath: "polygon(96.79% 41.33%, 2.29% 100%, 0.46% 73.33%, 0 0, 100% 0, 96.79% 41.33%)" }}
                />
                <div className={`absolute left-[-2px] top-[-15px] z-0 justify-center font-pretendard text-5xl font-bold ${accentText}`}>
                  {String(index + 1).padStart(2, "0")}
                </div>
                {cardKeywordIcons.map((icon, keywordIndex) => (
                  <Image
                    key={`${icon}-${keywordIndex}`}
                    src={icon}
                    alt="출혈"
                    width={26}
                    height={24}
                    className="absolute z-40 size-6 shadow-[0px_1px_1px_0px_rgba(0,0,0,0.25)]"
                    style={{ left: 17 + keywordIndex * 26, top: 299 }}
                  />
                ))}
                {resources.map((item, resourceIndex) => (
                  <span
                    key={`${item.resource.name}-value`}
                    className="absolute z-40 w-3 justify-center font-pretendard text-xl font-normal text-sky-800"
                    style={{ left: [18, 49.55, 82.11][resourceIndex], top: 329 }}
                  >
                    {item.value}
                  </span>
                ))}
                {resources.map((item, resourceIndex) => (
                  <Image
                    key={`${item.resource.name}-icon`}
                    src={item.resource.icon}
                    alt={item.resource.name}
                    width={13}
                    height={13}
                    className="absolute z-40 size-3"
                    style={{ left: [4, 36, 68][resourceIndex], top: [336, 335, 335][resourceIndex] }}
                  />
                ))}
                <div className="absolute left-[24px] top-[164px] z-40 justify-center whitespace-pre-line break-keep text-right font-pretendard text-lg font-normal leading-[23px] text-orange-200">
                  {formatIdentityName(card.identityName)}
                </div>
              </article>
            );
          })}
      </div>
      {isLoading && <p className="mt-3 text-right text-[13px] text-[#996633]">저장된 덱을 불러오는 중입니다.</p>}
    </section>
  );
}

function getCardImage(card: DeckSlot, index: number, isUsed: boolean) {
  const fallback = sinnerFallbacks[index] ?? sinnerFallbacks[0];
  if (card.identityName === "LCB 수감자") return fallback;

  const candidates = [card.urlNormal, card.url, card.afterProfileImage].filter(Boolean) as string[];
  const usable = candidates.find((src) => {
    if (src.startsWith("undefined/")) return false;
    if (src.startsWith("/")) return true;
    try {
      const url = new URL(src);
      return Boolean(url.hostname) && !url.hostname.includes("undefined");
    } catch {
      return false;
    }
  });
  return isUsed ? usable ?? fallback : fallback;
}

function formatIdentityName(name: string) {
  if (!name || name === "LCB 수감자") {
    return "로보토미\nE.G.O::\n사랑과\n증오의\n이름으로";
  }
  return name.replace(/\s+/g, "\n");
}

function SummaryBar({
  resourceCounts,
  attackCounts,
}: {
  resourceCounts: number[];
  attackCounts: number[];
}) {
  return (
    <section className="mt-[50px] flex h-14 items-center justify-between rounded-[1px] bg-[#170c0a] px-[52px]">
      <div className="flex items-center gap-[35px]">
        <span className="text-2xl font-bold leading-8 text-[#996633]">죄악 자원</span>
        <div className="flex items-center gap-[29px]">
          {resourceItems.map((item, index) => (
            <div key={item.name} className="flex items-center gap-[5px]">
              <Image src={item.icon} alt={item.name} width={25} height={30} />
              <MetricValue value={resourceCounts[index]} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-[40px]">
        <span className="text-2xl font-bold leading-8 text-[#996633]">공격 유형</span>
        <div className="flex items-center gap-[31px]">
          {attackItems.map((item, index) => (
            <div key={item.name} className="flex items-center gap-[7px]">
              <Image src={item.icon} alt={item.name} width={30} height={26} />
              <MetricValue value={attackCounts[index]} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MetricValue({ value }: { value: number }) {
  const active = value > 0;
  const glowing = value >= 10;

  return (
    <span className="relative inline-flex min-w-[14px] items-center justify-start text-2xl font-normal leading-8">
      {glowing && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#996633] blur-[5px]"
        />
      )}
      <span className={`relative ${active ? "text-[#ffd7ac]" : "text-[#6d421a]"}`}>
        {value}
      </span>
    </span>
  );
}

function BlessingSection({
  levels,
  showDetails,
  starTotal,
  onToggleDetails,
  onSetLevel,
  onSetAll,
}: {
  levels: BlessingState[];
  showDetails: boolean;
  starTotal: number;
  onToggleDetails: () => void;
  onSetLevel: (index: number, state: BlessingState) => void;
  onSetAll: (state: BlessingState) => void;
}) {
  return (
    <section className="mt-[49px]">
      <div className="flex h-14 items-center">
        <h2 className="text-right text-5xl font-bold leading-[54px] text-[#6d421a]">
          별의 가호
        </h2>
        <span className="ml-[18px] flex items-center gap-[5px] text-3xl font-normal leading-[38px] text-[#ffd7ac]">
          <Image src="/assets/building/star.png" alt="별빛" width={32} height={32} />
          {starTotal}
        </span>
        <div className="mx-[24px] h-px flex-1 bg-[#6d421a]" />
        <button
          type="button"
          onClick={onToggleDetails}
          className="flex items-center gap-[9px] text-lg font-normal text-[#996633]"
        >
          <span className="relative flex size-5 items-center justify-center rounded-full bg-[#996633]">
            <span className={`text-[14px] font-bold leading-none text-[#170c0a] ${showDetails ? "opacity-100" : "opacity-0"}`}>
              ✓
            </span>
          </span>
          가호 설명
        </button>
      </div>
      <div className="mt-[24px] grid grid-cols-[1014px_122px] gap-[16px]">
        <div className="grid grid-cols-5 gap-x-[7px] gap-y-[12px]">
          {blessingSource.map((blessing, index) => (
            <BlessingCard
              key={`${blessing.name}-${index}`}
              blessing={blessing}
              level={levels[index]}
              showDetails={showDetails}
              onSelect={() => onSetLevel(index, levels[index] === "inactive" ? "selected" : "inactive")}
              onPlus={() => onSetLevel(index, "plus")}
              onDouble={() => onSetLevel(index, "double")}
            />
          ))}
        </div>
        <div className="grid h-[168px] grid-rows-[78px_33px_33px] gap-y-[12px]">
          <BlessingActionButton onClick={() => onSetAll("selected")}>전체 선택</BlessingActionButton>
          <BlessingActionButton onClick={() => onSetAll("plus")}>모든 가호+</BlessingActionButton>
          <BlessingActionButton onClick={() => onSetAll("double")}>모든 가호++</BlessingActionButton>
        </div>
      </div>
    </section>
  );
}

function BlessingCard({
  blessing,
  level,
  showDetails,
  onSelect,
  onPlus,
  onDouble,
}: {
  blessing: (typeof blessingSource)[number];
  level: BlessingState;
  showDetails: boolean;
  onSelect: () => void;
  onPlus: () => void;
  onDouble: () => void;
}) {
  const reverse = level === "selected";
  const expanded = showDetails;
  return (
    <article
      className={`relative overflow-hidden rounded-[1px] ${
        reverse ? "bg-[#6d421a]" : "bg-[#170c0a]"
      } ${expanded ? "min-h-56 pb-[18px]" : "h-[78px]"}`}
    >
      <button
        type="button"
        aria-label={`${blessing.name} 선택`}
        onClick={onSelect}
        className="absolute inset-0 z-0"
      />
      <div
        className={`pointer-events-none absolute right-[12px] top-[-9px] text-6xl font-bold leading-none opacity-10 ${
          reverse ? "text-[#170c0a]" : "text-[#ffd7ac]"
        }`}
      >
        {blessing.cost}
      </div>
      <div
        className={`pointer-events-none absolute left-[13px] top-[9px] text-2xl font-bold leading-[29px] ${
          reverse ? "text-[#170c0a]" : "text-[#ffd7ac]"
        }`}
      >
        {blessing.name}
      </div>
      <div
        className="absolute left-[12px] top-[46px] z-10 grid h-5 w-[calc(100%-24px)] grid-cols-2 gap-[10px]"
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onPlus();
          }}
          className={`rounded-[1px] pb-px text-2xl font-bold leading-5 ${
            level === "plus"
              ? "bg-[#6d421a] text-[#ffd7ac]"
              : "bg-[#3a2716] text-[#996633]"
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
              ? "bg-[#6d421a] text-[#ffd7ac]"
              : "bg-[#3a2716] text-[#996633]"
          }`}
        >
          ++
        </button>
      </div>
      {expanded && (
        <ul className="relative z-10 mt-[99px] w-[184px] list-disc space-y-[4px] pl-[32px] pr-[10px] text-base font-bold leading-[21px] text-[#ffd7ac]">
          {blessing.effects.map((effect) => (
            <li key={effect}>
              <FormattedBlessingEffect text={effect} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function FormattedBlessingEffect({ text }: { text: string }) {
  const keywords = [
    "코스트",
    "테마팩",
    "상점 기프트",
    "상점 일반 새로고침",
    "기프트 판매 비용",
    "합 위력 증가",
    "피해량 증가",
    "보호",
    "속도 최댓값",
    "강화 상점",
    "E.G.O 기프트",
  ];
  const pattern = new RegExp(`(${keywords.map(escapeRegExp).join("|")})`, "g");

  return (
    <>
      {text.split(pattern).map((part, index) =>
        keywords.includes(part) ? (
          <span key={`${part}-${index}`} className="text-[#996633]">
            {part}
          </span>
        ) : (
          <span key={`${part}-${index}`} className="text-[#ffd7ac]">
            {part}
          </span>
        )
      )}
    </>
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
      className="rounded-[1px] px-[10px] text-center text-lg font-normal leading-[23px] text-[#996633] shadow-[inset_0_0_0_1px_#996633] hover:bg-[#996633] hover:text-[#170c0a]"
    >
      {children}
    </button>
  );
}

function GiftRows() {
  return (
    <section className="mt-[37px] space-y-[40px]">
      <div className="grid h-[120px] grid-cols-[1014px_122px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-[#170c0a]">
          <SectionTitle>시작 키워드<br />&기프트</SectionTitle>
          <div className="flex items-center gap-[24px] pr-[16px]">
            <div className="grid grid-cols-5 gap-[8px]">
              {Array.from({ length: 10 }).map((_, index) => (
                <Image key={index} src={keywordIcons[index % keywordIcons.length]} alt="" width={31} height={31} />
              ))}
            </div>
            <div className="flex gap-[10px]">
              <GiftIcon />
              <GiftIcon />
              <GiftIcon selected />
            </div>
            <div className="flex gap-[12px]">
              <GiftIcon />
              <EmptyGift />
              <EmptyGift />
            </div>
          </div>
        </div>
        <div className="grid grid-rows-2 gap-[20px]">
          <ActionButton>키워드 리셋</ActionButton>
          <ActionButton>기프트 리셋</ActionButton>
        </div>
      </div>

      <div className="grid h-[120px] grid-cols-[1014px_122px] gap-[16px]">
        <div className="grid grid-cols-[260px_1fr] bg-[#170c0a]">
          <SectionTitle>기프트 빌드</SectionTitle>
          <div className="flex items-center gap-[8px] pr-[16px]">
            <GiftIcon />
            <GiftIcon />
            <GiftIcon />
            {Array.from({ length: 5 }).map((_, index) => (
              <EmptyGift key={index} />
            ))}
            <button type="button" className="ml-auto flex h-[68px] w-[68px] items-center justify-center border border-[#3a2716] bg-[#281910] text-[45px] text-[#ffd7ac]">+</button>
          </div>
        </div>
        <ActionButton>에고 기프트<br />초기화</ActionButton>
      </div>
    </section>
  );
}

function PackGrid() {
  const filled = new Set([1, 2, 3, 4, 6, 8, 10]);

  return (
    <section className="mt-[70px]">
      <div className="mb-[9px] flex justify-end">
        <button type="button" className="flex items-center gap-[10px] text-[19px] text-[#996633]">
          <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[#996633] bg-[#996633] text-[#281910]">✓</span>
          팩에깊 표기
        </button>
      </div>
      <div className="grid grid-cols-[repeat(5,224px)] gap-x-[8px] gap-y-[35px]">
        {Array.from({ length: 15 }).map((_, index) => (
          <PackCard key={index} index={index + 1} filled={filled.has(index + 1)} />
        ))}
      </div>
    </section>
  );
}

function PackCard({ index, filled }: { index: number; filled: boolean }) {
  return (
    <article className="relative h-[386px] w-[224px] overflow-hidden bg-[#170c0a]">
      <div className="absolute -top-[54px] left-0 z-20 font-number text-[115px] leading-none text-[#6d421a]">{index}</div>
      <Image
        src={filled ? filledPack : emptyPack}
        alt={`테마팩 ${index}`}
        fill
        sizes="240px"
        className={`object-cover ${filled ? "" : "grayscale opacity-55"}`}
        style={{ objectPosition: "center top" }}
      />
      {filled && (
        <div className="absolute left-[7px] top-[7px] z-10 grid grid-cols-3 gap-[5px]">
          {Array.from({ length: index % 3 === 0 ? 10 : 12 }).map((_, gift) => (
            <GiftIcon key={gift} compact />
          ))}
        </div>
      )}
    </article>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center pl-[22px] font-title text-[45px] leading-[45px] text-[#6d421a]">
      {children}
    </div>
  );
}

function GiftIcon({ compact = false, selected = false }: { compact?: boolean; selected?: boolean }) {
  const size = compact ? 45 : 70;
  return (
    <div
      className={`relative shrink-0 border bg-[#281910] ${selected ? "border-[#996633]" : "border-[#3a2716]"}`}
      style={{ width: size, height: size }}
    >
      <span className="absolute -top-[10px] left-0 z-10 text-[18px] font-bold leading-none text-[#ffd7ac]">IV</span>
      <Image src={giftIcon} alt="기프트" fill sizes={`${size}px`} className="p-[7px]" />
    </div>
  );
}

function EmptyGift() {
  return (
    <div className="relative h-[70px] w-[70px] shrink-0 border border-[#3a2716] bg-[#281910] opacity-55">
      <Image src="/assets/menu/disabled.png" alt="" fill sizes="70px" className="p-[10px] opacity-35" />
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
      className="border border-[#6d421a] bg-[#281910] px-[10px] text-center text-[19px] leading-[23px] text-[#996633] hover:bg-[#996633] hover:text-[#281910]"
    >
      {children}
    </button>
  );
}
