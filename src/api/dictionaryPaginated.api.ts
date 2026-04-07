import { IdentityOptions } from "@/interfaces/identity";
import { EgoOptions } from "@/interfaces/ego";
import { PasiveOptions } from "@/interfaces/passive";

function getLength(value: string | number | string[]): number {
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length;
  } else if (typeof value === "number") {
    return 1; // 숫자 타입의 값은 항상 유효한 값으로 간주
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

export const getIdentityPaginated = async (options: IdentityOptions) => {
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
        if (key === "etcKeyword") {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `keyword=${encodedValues}`;
        } else {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `${key}=${encodedValues}`;
        }
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/identity?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/identity`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getEgoPaginated = async (options: EgoOptions) => {
  // 옵션들을 쿼리 문자열로 변환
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
        if (key === "etcKeyword") {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `keyword=${encodedValues}`;
        } else {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `${key}=${encodedValues}`;
        }
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  // 배열이 아닌 경우: 속도랑 가중치 현재 API 에러로 제외하고 호출
  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/ego?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/ego`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getPassivePaginated = async (options: PasiveOptions) => {
  // 옵션들을 쿼리 문자열로 변환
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
        if (key === "etcKeyword") {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `keyword=${encodedValues}`;
        } else {
          const encodedValues = value
            .map((val) => encodeURIComponent(val))
            .join(",");
          return `${key}=${encodedValues}`;
        }
      }
      return `${key}=${encodeURIComponent(value)}`;
    })
    .join("&");

  // 배열이 아닌 경우: 속도랑 가중치 현재 API 에러로 제외하고 호출
  const uri = query
    ? `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/skill/6?${query}`
    : `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/skill/6`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.FILTER },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getAllIdentityPaginated = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/paginated/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.ALL },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};
