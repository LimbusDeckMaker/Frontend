import {
  loadRerollTierCache,
  loadKeywordTierCache,
} from "@/utils/cacheUtils";

type RerollTierItem = {
  sinnerName: string;
  identityId: number;
  identityName: string;
  afterProfileImage: string;
  beforeProfileImage: string;
  grade: "S" | "A" | "B";
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType: string[];
  beforeSeason: boolean;
  beforeZoomImage?: string;
  afterZoomImage?: string;
  season: number;
};

type KeywordTierItem = {
  sinnerName: string;
  identityId: number;
  identityName: string;
  afterProfileImage: string;
  grade: string;
  keyword: string[];
  season: number;
};

/**
 * 오프라인 상태 확인 유틸리티
 */
const isOffline = (): boolean => {
  return typeof navigator !== 'undefined' && !navigator.onLine;
};

/**
 * 캐시 우선 + 오프라인 대응 래퍼
 */
async function fetchWithCacheFallback<T>(
  cacheLoader: () => Promise<T | null>,
  apiUrl: string,
  errorMessage: string = "데이터를 불러올 수 없습니다"
): Promise<T> {
  // 1. 캐시 로드 시도
  const cachedData = await cacheLoader();
  
  // 2. 오프라인이면 캐시만 사용
  if (isOffline()) {
    if (cachedData) {
      console.log("📴 Offline - using cache");
      return cachedData;
    }
    throw new Error("오프라인 상태이며 캐시된 데이터가 없습니다.");
  }

  // 3. 캐시가 있으면 반환 (빠른 응답)
  if (cachedData) {
    console.log("✅ Using cached data");
    return cachedData;
  }

  // 4. 캐시 없으면 API 호출
  try {
    console.log("📡 Fetching from API");
    const response = await fetch(apiUrl, {
      cache: "no-cache",
      next: { revalidate: 86400 },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    // 5. API 실패 시 캐시 재확인
    const fallbackCache = await cacheLoader();
    if (fallbackCache) {
      console.warn("⚠️ API failed - using cache", error);
      return fallbackCache;
    }
    
    console.error("❌ Both cache and API failed", error);
    throw new Error(errorMessage);
  }
}

export const getRerollTier = async (): Promise<RerollTierItem[]> => {
  const result = await fetchWithCacheFallback(
    loadRerollTierCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/identity/reroll`,
    "리롤 티어 데이터를 불러올 수 없습니다"
  );
  return result as RerollTierItem[];
};

export const getKeywordTier = async (): Promise<KeywordTierItem[]> => {
  const result = await fetchWithCacheFallback(
    loadKeywordTierCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/identity/keyword`,
    "키워드 티어 데이터를 불러올 수 없습니다"
  );
  return result as KeywordTierItem[];
};
