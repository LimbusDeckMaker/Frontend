export type BlessingState = "inactive" | "selected" | "plus" | "double";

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
