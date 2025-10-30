import { IdentityOptions, Identity } from "@/interfaces/identity";
import { EgoOptions, EgoData } from "@/interfaces/ego";
import { PasiveOptions, PassiveData } from "@/interfaces/passive";
import {
  loadIdentityListCache,
  loadEgoListCache,
  loadPassiveCache,
} from "@/utils/cacheUtils";
import {
  filterIdentities,
  filterEgos,
  filterPassives,
} from "@/utils/filterUtils";

/**
 * 캐시 우선 + 서버 장애 대응 래퍼
 */
async function fetchWithCacheFallback<T>(
  cacheLoader: () => Promise<T | null>,
  apiUrl: string,
  errorMessage: string = "데이터를 불러올 수 없습니다"
): Promise<T> {
  // 1. 캐시 로드 시도
  const cachedData = await cacheLoader();
  
  // 2. 캐시가 있으면 반환 (빠른 응답)
  if (cachedData) {
    console.log("✅ Using cached data");
    return cachedData;
  }

  // 3. 캐시 없으면 API 호출
  try {
    console.log("📡 Fetching from API");
    const response = await fetch(apiUrl, {
      cache: "no-cache",
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    // 4. API 실패 시 캐시 재확인 (race condition 대응)
    const fallbackCache = await cacheLoader();
    if (fallbackCache) {
      console.warn("⚠️ API failed - falling back to cache", error);
      return fallbackCache;
    }
    
    console.error("❌ Both cache and API failed", error);
    throw new Error(errorMessage);
  }
}

export const getIdentity = async (
  options: IdentityOptions
): Promise<Identity[]> => {
  const allIdentities = await fetchWithCacheFallback<Identity[]>(
    loadIdentityListCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`,
    "인격 데이터를 불러올 수 없습니다"
  );

  console.log("Filtering identities on client side");
  return filterIdentities(allIdentities, options);
};

export const getEgo = async (options: EgoOptions): Promise<EgoData[]> => {
  const allEgos = await fetchWithCacheFallback<EgoData[]>(
    loadEgoListCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/ego`,
    "E.G.O 데이터를 불러올 수 없습니다"
  );

  console.log("✅ Filtering E.G.O on client side");
  return filterEgos(allEgos, options);
};

export const getPassive = async (options: PasiveOptions): Promise<PassiveData[]> => {
  const allPassives = await fetchWithCacheFallback<PassiveData[]>(
    loadPassiveCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/skill/6`,
    "패시브 데이터를 불러올 수 없습니다"
  );

  console.log("Filtering passives on client side");
  return filterPassives(allPassives, options);
};

export const getAllIdentity = async (): Promise<Identity[]> => {
  return fetchWithCacheFallback<Identity[]>(
    loadIdentityListCache,
    `${process.env.NEXT_PUBLIC_API_URL}/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`,
    "전체 인격 데이터를 불러올 수 없습니다"
  );
};
