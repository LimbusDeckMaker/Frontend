import { IdentityOptions } from "@/interfaces/identity";
import { EgoOptions } from "@/interfaces/ego";
import { PasiveOptions } from "@/interfaces/passive";
import { buildDictionaryQuery } from "@/lib/buildDictionaryQuery";

export const getIdentityPaginated = async (options: IdentityOptions) => {
  const query = buildDictionaryQuery(options);

  const uri = query
    ? `/api/dictionary/paginated/new/identity?${query}`
    : `/api/dictionary/paginated/new/identity`;

  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const getEgoPaginated = async (options: EgoOptions) => {
  const query = buildDictionaryQuery(options);

  const uri = query
    ? `/api/dictionary/paginated/new/ego?${query}`
    : `/api/dictionary/paginated/new/ego`;

  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const getPassivePaginated = async (options: PasiveOptions) => {
  const query = buildDictionaryQuery(options);
  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/skill/6?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/skill/6`;

  const response = await fetch(uri, {
    next: { revalidate: 3600 },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getAllIdentityPaginated = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/new/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`;

  const response = await fetch(uri, {
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};
