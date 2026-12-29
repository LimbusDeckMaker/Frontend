import { fetchInternal } from "./fetchClient";
import { buildDictionaryQuery } from "@/lib/buildDictionaryQuery";
import type { IdentityOptions, IdentityData } from "@/interfaces/identity";
import type { EgoOptions, EgoData } from "@/interfaces/ego";
import type { PassiveOptions, PassiveData } from "@/interfaces/passive";
import type { PaginatedResult } from "@/lib/dictionaryPage";

export const getIdentityPaginated = (
  options: IdentityOptions
): Promise<PaginatedResult<IdentityData>> => {
  const query = buildDictionaryQuery(options);
  const path = query
    ? `/api/dictionary/paginated/new/identity?${query}&type=and`
    : `/api/dictionary/paginated/new/identity?type=and`;
  return fetchInternal.get<PaginatedResult<IdentityData>>(path);
};

export const getEgoPaginated = (
  options: EgoOptions
): Promise<PaginatedResult<EgoData>> => {
  const query = buildDictionaryQuery(options);
  const path = query
    ? `/api/dictionary/paginated/new/ego?${query}&type=and`
    : `/api/dictionary/paginated/new/ego?type=and`;
  return fetchInternal.get<PaginatedResult<EgoData>>(path);
};

export const getPassivePaginated = (
  options: PassiveOptions
): Promise<PaginatedResult<PassiveData>> => {
  const query = buildDictionaryQuery(options);
  const path = query
    ? `/api/dictionary/paginated/new/passive?${query}&type=and`
    : `/api/dictionary/paginated/new/passive?type=and`;
  return fetchInternal.get<PaginatedResult<PassiveData>>(path);
};
