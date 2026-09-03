import { fetchClient } from "./fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";
import type { Identity } from "@/interfaces/identity";

/** 보유 인격 목록 반환 */
export const getAllIdentity = async (): Promise<Identity[]> => {
  const result = await fetchClient.get<Identity[] | { list?: Identity[] }>(
    "/dictionary/my-identity",
    { revalidate: CACHE_TIME.ALL, tags: ["identities"] }
  );

  return Array.isArray(result) ? result : (result.list ?? []);
};
