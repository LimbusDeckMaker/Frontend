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
  videoId: string;
}

interface Identity {
  id: number;
  name: string;
  character: string;
  season: number;
  grade: number;
  affiliation: string;
  beforeImage: string;
  afterImage: string | null;
  keyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

export const fetchIdentityList = async (): Promise<Identity[]> => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`;
  const response = await fetch(url, {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return await response.json();
};

interface Ego {
  id: number;
  name: string;
  character: string;
  season: number;
  grade: number;
  image: string;
  zoomImage: string;
  keyword: string[];
  resources: string[];
  types: string[];
  minSpeed: number;
  maxSpeed: number;
  minWeight: number;
  maxWeight: number;
}

export const fetchEgoList = async (): Promise<Ego[]> => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`;
  const response = await fetch(url, {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return await response.json();
};

interface Passive {
  sinnerName: string;
  identityName: string;
  season: number;
  grade: number;
  keyword: string[];
  afterProfileImage: string;
  identitySkillLevelInfos: any[];
}

export const fetchPassiveList = async (): Promise<Passive[]> => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/skill/6`;
  const response = await fetch(url, {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return await response.json();
};

export const fetchNews = async (): Promise<News[]> => {
  const newsURL = `${process.env.NEXT_PUBLIC_API_URL}/main/news`;
  const response = await fetch(newsURL, {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const result = await response.json();
  const normalized =
    result && typeof result === "object" && "data" in result
      ? result
      : { data: result };
  return normalized.data;
};

export const fetchNotice = async (): Promise<Notice[]> => {
  const noticeURL = `${process.env.NEXT_PUBLIC_API_URL}/board/notice`;
  const response = await fetch(noticeURL, {
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const result = await response.json();
  const normalized =
    result && typeof result === "object" && "data" in result
      ? result
      : { data: result };
  return normalized.data;
};

export const fetchYoutube = async (): Promise<Youtube> => {
  const youtubeURL = `${process.env.NEXT_PUBLIC_API_URL}/main/youtube`;
  const response = await fetch(youtubeURL, {
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const raw = await response.json();
  // {data: {videoId}} 또는 {data: {youtubeId}} 또는 최상위에 키가 있는 경우까지 정규화
  const videoId =
    raw?.data?.videoId ??
    raw?.data?.youtubeId ??
    raw?.videoId ??
    raw?.youtubeId;
  return { videoId };
};

// 하위 호환성을 위한 기존 함수명 유지 (deprecated)
export const getNews = fetchNews;
export const getNotice = fetchNotice;
export const getYoutube = fetchYoutube;
