// 캐시 시간 상수 (초 단위)
const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
};

export const getSearch = async (sinneridx: number) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  const uri = `${baseUrl}/dictionary/search/new/${sinneridx}`;

  const response = await fetch(uri, {
    next: { revalidate: CACHE_TIME.ALL },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};
