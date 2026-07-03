import { fetchClient } from "./fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";
import type { RerollTierItem, KeywordTierItem } from "@/interfaces/tier";

export const getRerollTier = (): Promise<RerollTierItem[]> =>
  fetchClient.get<RerollTierItem[]>("/dictionary/tier/new/identity/reroll", {
    revalidate: CACHE_TIME.ALL,
  });

export const getKeywordTier = (): Promise<KeywordTierItem[]> =>
  fetchClient.get<KeywordTierItem[]>("/dictionary/tier/new/identity/keyword", {
    revalidate: CACHE_TIME.ALL,
  });
