import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";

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

export type BlessingState = "inactive" | "selected" | "plus" | "double";

export function blessingStateWeight(state: BlessingState) {
  if (state === "inactive") return 0;
  if (state === "selected") return 1;
  if (state === "plus") return 2;
  return 3;
}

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
