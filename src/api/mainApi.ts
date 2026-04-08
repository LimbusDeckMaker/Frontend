// 캐시 시간 상수 (초 단위)
const CACHE_TIME = {
  ALL: 86400, // 24시간
  FILTER: 3600, // 1시간
  DETAIL: 86400, // 24시간
};

export const getNews = async () => {
  const newsURL = `${process.env.NEXT_PUBLIC_API_URL}/main/news`;

  const response = await fetch(newsURL, {
    next: { revalidate: CACHE_TIME.ALL },
  });
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const result = await response.json();
  return result;
};

export const getNotice = async () => {
  const noticeURL = `${process.env.NEXT_PUBLIC_API_URL}/board/notice`;

  const response = await fetch(noticeURL, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const result = await response.json();
  return result;
};

export const getYoutube = async () => {
  const youtubeURL = `${process.env.NEXT_PUBLIC_API_URL}/main/youtube`;

  const response = await fetch(youtubeURL, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const result = await response.json();
  return result;
};
