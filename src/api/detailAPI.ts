import { fetchClient } from "./fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";
import type { IdentityData } from "@/interfaces/identityDetail";
import type { EgoDetail } from "@/interfaces/egoDetail";

export const getIdentityDetail = (id: number): Promise<IdentityData> =>
  fetchClient.get<IdentityData>(`/dictionary/identity/${id}`, {
    revalidate: CACHE_TIME.DETAIL,
  });

export const getEgoDetail = (id: number): Promise<EgoDetail> =>
  fetchClient.get<EgoDetail>(`/dictionary/ego/${id}`, {
    revalidate: CACHE_TIME.DETAIL,
  });
