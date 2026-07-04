import { fetchClient } from "./fetchClient";
import type { IdentityListInfoDto, EgoInfoDto } from "@/interfaces/search";

export interface DeckListItem {
  name: string;
  identityList: number[];
  egoList: number[];
}

export interface CreateDeckRequest {
  name: string;
  deckList: DeckListItem[];
}

export interface CreateDeckResponse {
  deckKey: string;
  limbusDeckKeyList: string[];
  uuid: string;
}

export interface DeckInfo {
  identityListInfoDto: IdentityListInfoDto[];
  egoListInfoDto: EgoInfoDto[];
}

export interface DeckResponse {
  name?: string;
  deckList: DeckInfo[];
}

/** 거던 덱 리스트 등록 */
export const postDeck = (
  payload: CreateDeckRequest
): Promise<CreateDeckResponse> =>
  fetchClient.post<CreateDeckResponse>("/deck", payload, {
    cache: "no-store",
  });

export const getDeck = (uuid: string): Promise<DeckResponse> =>
  fetchClient.get<DeckResponse>(`/deck/${encodeURIComponent(uuid)}`, {
    cache: "no-store",
  });
