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
  const myIdentityUri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/my-identity`;
  const identityUri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity`;

  const [myIdentityResponse, identityResponse] = await Promise.all([
    fetch(myIdentityUri, {
      next: {
        revalidate: CACHE_TIME.ALL,
        tags: ["identities"],
      },
    }),
    fetch(identityUri, {
      next: {
        revalidate: CACHE_TIME.ALL,
        tags: ["identities"],
      },
    }),
  ]);

  if (!myIdentityResponse.ok) {
    throw new Error(`HTTP error! status: ${myIdentityResponse.status}`);
  }

  if (!identityResponse.ok) {
    throw new Error(`HTTP error! status: ${identityResponse.status}`);
  }

  const myIdentityResult = await myIdentityResponse.json();
  const identityResult = await identityResponse.json();
  // 배열 보장 로직 추가
  const myIdentityList = Array.isArray(myIdentityResult)
    ? myIdentityResult
    : (myIdentityResult.list ?? []);
  const identityList = Array.isArray(identityResult)
    ? identityResult
    : (identityResult.list ?? []);
  const gradeById = new Map(
    identityList.map((identity: { id: number; grade?: number }) => [
      identity.id,
      identity.grade,
    ])
  );

  return myIdentityList.map((identity: { id: number }) => ({
    ...identity,
    grade: gradeById.get(identity.id),
  }));
};
