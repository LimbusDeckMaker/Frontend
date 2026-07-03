import { fetchClient } from "./fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";
import type { SearchResponse } from "@/interfaces/search";

export const getSearch = (sinnerIdx: number): Promise<SearchResponse> =>
  fetchClient.get<SearchResponse>(`/dictionary/search/new/${sinnerIdx}`, {
    revalidate: CACHE_TIME.ALL,
  });
