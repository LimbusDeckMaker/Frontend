// 캐시 시간 상수 (초 단위)
const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
};

export const getIdentityDetail = async (id: number) => {
  const identityURL = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity/${id}`;

  const response = await fetch(identityURL, {
    next: { revalidate: CACHE_TIME.DETAIL },
  });
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const result = await response.json();
  return result;
};

export const getEgoDetail = async (id: number) => {
  const identityURL = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego/${id}`;

  const response = await fetch(identityURL, {
    next: { revalidate: CACHE_TIME.DETAIL },
  });
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const result = await response.json();
  return result;
};
