/**
 * Main API 함수들
 * 캐시 로직 없이 순수하게 API만 호출
 * useCacheFirstQuery 훅과 함께 사용
 */

interface News {
  id: number;
  title: string;
  content: string;
  date: string;
}

interface Notice {
  id: number;
  title: string;
  content: string;
  date: string;
}

interface Youtube {
  youtubeId: string;
}

export const fetchNews = async (): Promise<{ data: News[] }> => {
  const newsURL = `${process.env.NEXT_PUBLIC_API_URL}/main/news`;
  const response = await fetch(newsURL, {
    cache: "force-cache",
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  return response.json();
};

export const fetchNotice = async (): Promise<{ data: Notice[] }> => {
  const noticeURL = `${process.env.NEXT_PUBLIC_API_URL}/board/notice`;
  const response = await fetch(noticeURL, {
    cache: "no-cache",
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  return response.json();
};

export const fetchYoutube = async (): Promise<{ data: Youtube }> => {
  const youtubeURL = `${process.env.NEXT_PUBLIC_API_URL}/main/youtube`;
  const response = await fetch(youtubeURL, {
    cache: "no-cache",
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  return response.json();
};

// 하위 호환성을 위한 기존 함수명 유지 (deprecated)
export const getNews = fetchNews;
export const getNotice = fetchNotice;
export const getYoutube = fetchYoutube;
