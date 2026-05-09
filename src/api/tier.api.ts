// 캐시 시간 상수 (초 단위)
const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
};

export const getRerollTier = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/new/identity/reroll`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.ALL },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getKeywordTier = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/new/identity/keyword`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.ALL },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};
