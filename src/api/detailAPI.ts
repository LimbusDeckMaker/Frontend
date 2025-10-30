import {
  loadIdentityDetailCache,
  loadEgoDetailCache,
} from "@/utils/cacheUtils";
import { IdentityDetail } from "@/interfaces/identityDetail";
import { EgoDetail } from "@/interfaces/egoDetail";

/**
 * 오프라인 상태 확인 유틸리티
 */
const isOffline = (): boolean => {
  return typeof navigator !== 'undefined' && !navigator.onLine;
};

/**
 * ID 기반 캐시 로더를 위한 래퍼 함수 생성기
 */
function createIdCacheLoader<T>(
  loader: (id: number) => Promise<T | null>
) {
  return (id: number) => () => loader(id);
}

/**
 * 캐시 우선 + 오프라인 대응 래퍼
 */
async function fetchWithCacheFallback<T>(
  cacheLoader: () => Promise<T | null>,
  apiUrl: string,
  errorMessage = "데이터를 불러올 수 없습니다"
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

export const getIdentityDetail = async (id: number): Promise<IdentityDetail> => {
  const result = await fetchWithCacheFallback(
    createIdCacheLoader(loadIdentityDetailCache)(id),
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity/${id}`,
    `인격 상세 정보(ID: ${id})를 불러올 수 없습니다`
  );
  
  // API 응답이 { data: IdentityDetail } 형태면 data 추출
  if (result && typeof result === 'object' && 'data' in result) {
    return (result as { data: IdentityDetail }).data;
  }
  
  // 캐시 데이터는 이미 IdentityDetail 형태
  return result as IdentityDetail;
};

export const getEgoDetail = async (id: number): Promise<EgoDetail> => {
  const result = await fetchWithCacheFallback(
    createIdCacheLoader(loadEgoDetailCache)(id),
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego/${id}`,
    `E.G.O 상세 정보(ID: ${id})를 불러올 수 없습니다`
  );
  
  // API 응답이 { data: EgoDetail } 형태면 data 추출
  if (result && typeof result === 'object' && 'data' in result) {
    return (result as { data: EgoDetail }).data;
  }
  
  // 캐시 데이터는 이미 EgoDetail 형태
  return result as EgoDetail;
};
