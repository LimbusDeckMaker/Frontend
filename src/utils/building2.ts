import type { EgoInfoDto, IdentityListInfoDto } from "@/interfaces/search";
import type { BlessingState, DeckSlot } from "@/interfaces/building2";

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
