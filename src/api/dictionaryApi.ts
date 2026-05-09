import { IdentityOptions } from "@/interfaces/identity";
import { EgoOptions } from "@/interfaces/ego";
import { PasiveOptions } from "@/interfaces/passive";

function getLength(value: string | number | string[]): number {
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length;
  } else if (typeof value === "number") {
    return 1;
  } else {
    return 0;
  }
}

// 캐시 시간 상수 (초 단위)
const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
};

export const getIdentity = async (options: IdentityOptions) => {
  const query = Object.entries(options)
    .filter(
      ([_, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        getLength(value) &&
        _
    )
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const encodedValues = value
          .map((val) => encodeURIComponent(val))
          .join(",");
        return key === "etcKeyword"
          ? `keyword=${encodedValues}`
          : `${key}=${encodedValues}`;
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return response.json();
};

export const getEgo = async (options: EgoOptions) => {
  const query = Object.entries(options)
    .filter(
      ([_, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        getLength(value) !== 0 &&
        _
    )
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const encodedValues = value
          .map((val) => encodeURIComponent(val))
          .join(",");
        return key === "etcKeyword"
          ? `keyword=${encodedValues}`
          : `${key}=${encodedValues}`;
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return response.json();
};

export const getPassive = async (options: PasiveOptions) => {
  const query = Object.entries(options)
    .filter(
      ([_, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        getLength(value) !== 0 &&
        _
    )
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const encodedValues = value
          .map((val) => encodeURIComponent(val))
          .join(",");
        return key === "etcKeyword"
          ? `keyword=${encodedValues}`
          : `${key}=${encodedValues}`;
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/skill/6?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/skill/6`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return response.json();
};

export const getAllIdentity = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/my-identity`;

  const response = await fetch(uri, {
    next: {
      revalidate: CACHE_TIME.ALL,
      tags: ["identities"],
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  // 배열 보장 로직 추가
  return Array.isArray(result) ? result : (result.list ?? []);
};
