import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import egoGiftManifest from "../../../public/assets/egoGift/manifest.json";
import themePackGiftManifest from "../../../public/assets/themePack/egoGiftManifest.json";
import themePackManifest from "../../../public/assets/themePack/manifest.json";

export const RESOURCE_ITEMS = [
  { name: "분노", icon: "/assets/resource/Wrath.webp" },
  { name: "색욕", icon: "/assets/resource/Lust.webp" },
  { name: "나태", icon: "/assets/resource/Sloth.webp" },
  { name: "탐식", icon: "/assets/resource/Gluttony.webp" },
  { name: "우울", icon: "/assets/resource/Gloom.webp" },
  { name: "오만", icon: "/assets/resource/Pride.webp" },
  { name: "질투", icon: "/assets/resource/Envy.webp" },
] as const;

export const ATTACK_ITEMS = [
  { name: "참격", icon: "/assets/attackType/infoAttackType/slash_small.webp" },
  { name: "관통", icon: "/assets/attackType/infoAttackType/pierce_small.webp" },
  { name: "타격", icon: "/assets/attackType/infoAttackType/blunt_small.webp" },
] as const;

export const SINNER_FALLBACKS = [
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

export const BLESSING_SOURCE = [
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

export const KEYWORD_ICONS = [
  "/assets/keyword/화상.webp",
  "/assets/keyword/출혈.webp",
  "/assets/keyword/진동.webp",
  "/assets/keyword/파열.webp",
  "/assets/keyword/침잠.webp",
  "/assets/keyword/호흡.webp",
  "/assets/keyword/충전.webp",
  "/assets/attackType/infoAttackType/slash_small.webp",
  "/assets/attackType/infoAttackType/pierce_small.webp",
  "/assets/attackType/infoAttackType/blunt_small.webp",
];

export const GIFT_ICON = "/assets/keyword/가호.webp";

export const CARD_KEYWORD_ICONS = [
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
];

export const THEME_PACK_DRAG_STEP = 118;
export const THEME_PACK_DRAG_THRESHOLD = 62;

export type ThemePackOption = {
  koreanName: string;
  englishName: string;
  path: string;
};

export type ThemePackGift = {
  koreanName: string | null;
  englishName: string;
  image: string | null;
};

type ThemePackGiftManifestItem = {
  koreanName: string;
  englishName: string;
  themeImage: string;
  gifts: ThemePackGift[];
};

export const THEME_PACK_OPTIONS = themePackManifest as ThemePackOption[];

export type EgoGiftOption = {
  name: string;
  koreanName?: string;
  category: string;
  path: string;
};

export const EGO_GIFT_OPTIONS = egoGiftManifest as EgoGiftOption[];

export const THEME_PACK_GIFT_BY_NAME = new Map(
  (themePackGiftManifest as ThemePackGiftManifestItem[]).map((pack) => [
    pack.koreanName,
    pack.gifts,
  ])
);

export type DeckSlot = {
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

export type BlessingState = "inactive" | "selected" | "plus" | "double";

export function blessingStateWeight(state: BlessingState) {
  if (state === "inactive") return 0;
  if (state === "selected") return 1;
  if (state === "plus") return 2;
  return 3;
}

export const toDeckSlot = (
  identity: IdentityListInfoDto,
  egos: EgoInfoDto[],
  index: number
): DeckSlot => ({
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

export function modulo(value: number, length: number) {
  return ((value % length) + length) % length;
}
