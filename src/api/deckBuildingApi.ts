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

export interface PackEgoGiftDto {
  id: number;
  name: string;
  nameEn: string;
  image: string;
}

export interface PackDto {
  id: number;
  name: string;
  nameEn: string;
  image: string;
  depth: number | null;
  keyword: string[];
}

export interface PackDetailDto extends PackDto {
  egoGiftList: PackEgoGiftDto[];
}

export interface EgoGiftDto {
  id: number;
  name: string;
  nameEn: string;
  image: string;
  keyword: string[];
}

export interface EgoGiftDetailDto extends EgoGiftDto {
  description: string;
}

export interface StarterBuffEffectDto {
  id: number;
  level: string;
  description: string;
}

export interface StarterBuffDto {
  id: number;
  name: string;
  nameEn: string;
  image: string;
  cost: string;
  starterBuffEffectDtoList: StarterBuffEffectDto[];
}

export const getPacks = (): Promise<PackDto[]> =>
  fetchClient.get<PackDto[]>("/dictionary/pack");

export const getPackDetail = (id: number): Promise<PackDetailDto> =>
  fetchClient.get<PackDetailDto>(`/dictionary/pack/${id}`);

export const getEgoGifts = (): Promise<EgoGiftDto[]> =>
  fetchClient.get<EgoGiftDto[]>("/dictionary/ego-gift");

export const getEgoGiftDetail = (id: number): Promise<EgoGiftDetailDto> =>
  fetchClient.get<EgoGiftDetailDto>(`/dictionary/ego-gift/${id}`);

export const getStarterBuffs = (): Promise<StarterBuffDto[]> =>
  fetchClient.get<StarterBuffDto[]>("/dictionary/starter-buff");
