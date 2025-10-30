// 캐시 유틸리티 함수
// 빌드 시점에 생성된 캐시 데이터를 불러오는 함수들

import { Identity } from "@/interfaces/identity";
import { IdentityData } from "@/interfaces/identityDetail";
import { EgoData } from "@/interfaces/ego";
import { EgoDetail } from "@/interfaces/egoDetail";
import { PassiveData } from "@/interfaces/passive";

// Main 페이지 캐시 데이터를 번들에 포함 (네트워크 요청 없음)
import newsCache from "../../public/api-cache/main/news.json";
import noticeCache from "../../public/api-cache/main/notice.json";
import youtubeCache from "../../public/api-cache/main/youtube.json";

// Identity Detail 번들 (모든 identity 데이터 포함)
import { getIdentityFromBundle, hasIdentityInBundle } from "@/data/identity-bundle";

interface CacheFile<T> {
  version: string;
  endpoint: string;
  timestamp: string;
  hash: string;
  data: T;
}

/**
 * 캐시 파일을 불러오는 함수
 * @param cachePath - /api-cache/ 이후의 경로 (예: 'identity/all.json')
 * @returns 캐시된 데이터 또는 null
 */
export async function loadFromCache<T>(cachePath: string): Promise<T | null> {
  try {
    // 1. localStorage 확인 (런타임 갱신 캐시) - 클라이언트 전용
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const localStorageKey = `cache:${cachePath}`;
      const localCache = localStorage.getItem(localStorageKey);
      if (localCache) {
        const parsed = JSON.parse(localCache);
        console.log(`✅ LocalStorage cache hit: ${cachePath}`);
        return parsed.data as T;
      }
    }

    // 2. 빌드 시점 캐시 파일 확인
    const response = await fetch(`/api-cache/${cachePath}`);
    
    if (!response.ok) {
      console.warn(`⚠️ Cache miss: ${cachePath}`);
      return null;
    }

    const cacheFile: CacheFile<T> = await response.json();
    console.log(`✅ Build cache hit: ${cachePath}`);
    
    return cacheFile.data;
  } catch (error) {
    console.error(`❌ Cache load error for ${cachePath}:`, error);
    return null;
  }
}

/**
 * 런타임에 캐시를 갱신하는 함수 (localStorage 사용)
 * @param cachePath - 캐시 경로
 * @param data - 저장할 데이터
 */
export function updateCache<T>(cachePath: string, data: T): void {
  // SSR 환경에서는 localStorage가 없으므로 체크
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  
  try {
    const localStorageKey = `cache:${cachePath}`;
    const cacheEntry = {
      data,
      timestamp: new Date().toISOString(),
      version: "runtime",
    };
    localStorage.setItem(localStorageKey, JSON.stringify(cacheEntry));
    console.log(`💾 Cache updated: ${cachePath}`);
  } catch (error) {
    console.error(`❌ Cache update error for ${cachePath}:`, error);
  }
}

/**
 * 두 데이터가 동일한지 비교
 */
export function isCacheEqual<T>(cached: T, fresh: T): boolean {
  return JSON.stringify(cached) === JSON.stringify(fresh);
}

/**
 * Identity 전체 리스트 캐시 로드
 */
export async function loadIdentityListCache(): Promise<Identity[] | null> {
  return loadFromCache<Identity[]>('identity/all.json');
}

/**
 * Identity 상세 정보 캐시 로드
 * 우선순위: 1) 번들 (동기) 2) localStorage 3) 빌드 캐시
 */
export async function loadIdentityDetailCache(id: number): Promise<IdentityData | null> {
  // 1. 번들에서 먼저 확인 (0ms, 네트워크 요청 없음!)
  if (hasIdentityInBundle(id)) {
    const bundleData = getIdentityFromBundle(id);
    console.log(`⚡ Bundle hit: identity-${id} (0ms)`);
    return bundleData;
  }

  // 2. 없으면 기존 캐시 로직 사용
  console.warn(`⚠️ Identity ${id} not in bundle, falling back to fetch`);
  return loadFromCache<IdentityData>(`identity/details/${id}.json`);
}

/**
 * Identity 상세 정보 동기 캐시 로드 (번들만)
 * SSR에서 즉시 사용 가능
 */
export function loadIdentityDetailCacheSync(id: number): IdentityData | null {
  if (hasIdentityInBundle(id)) {
    const bundleData = getIdentityFromBundle(id);
    console.log(`⚡ Bundle hit (sync): identity-${id} (0ms)`);
    return bundleData;
  }
  return null;
}

/**
 * E.G.O 전체 리스트 캐시 로드
 */
export async function loadEgoListCache(): Promise<EgoData[] | null> {
  return loadFromCache<EgoData[]>('ego/all.json');
}

/**
 * E.G.O 상세 정보 캐시 로드
 */
export async function loadEgoDetailCache(id: number): Promise<EgoDetail | null> {
  return loadFromCache<EgoDetail>(`ego/details/${id}.json`);
}

/**
 * E.G.O 상세 정보 동기 캐시 로드 (번들 없음)
 * SSR에서는 null 반환, 클라이언트에서 비동기 로드
 */
export function loadEgoDetailCacheSync(): EgoDetail | null {
  // EGO는 번들이 없으므로 항상 null 반환
  return null;
}

/**
 * Passive 데이터 캐시 로드
 */
export async function loadPassiveCache(): Promise<PassiveData[] | null> {
  return loadFromCache<PassiveData[]>('passive/all.json');
}

/**
 * Main 페이지 데이터 캐시 로드 (번들에 포함 - 네트워크 요청 없음)
 */
export async function loadNewsCache(): Promise<Array<{ id: number; title: string; content: string; date: string; }> | null> {
  try {
    // 1. localStorage 확인 - 클라이언트 전용
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const localStorageKey = `cache:main/news.json`;
      const localCache = localStorage.getItem(localStorageKey);
      if (localCache) {
        const parsed = JSON.parse(localCache);
        console.log(`✅ LocalStorage cache hit: main/news.json`);
        return parsed.data;
      }
    }

    // 2. 번들에 포함된 데이터 반환 (네트워크 요청 없음!)
    console.log(`✅ Bundle cache hit (0ms): main/news.json`);
    return newsCache.data as any;
  } catch (error) {
    console.error(`❌ Cache load error for main/news.json:`, error);
    return null;
  }
}

/**
 * News 데이터 동기 캐시 로드 (번들에 포함됨)
 */
export function loadNewsCacheSync(): Array<{ id: number; title: string; content: string; date: string; }> | null {
  try {
    return newsCache.data as any;
  } catch (error) {
    console.error(`❌ Sync cache load error for main/news.json:`, error);
    return null;
  }
}

export async function loadNoticeCache(): Promise<Array<{ id: number; title: string; content: string; date: string; }> | null> {
  try {
    // 1. localStorage 확인 - 클라이언트 전용
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const localStorageKey = `cache:main/notice.json`;
      const localCache = localStorage.getItem(localStorageKey);
      if (localCache) {
        const parsed = JSON.parse(localCache);
        console.log(`✅ LocalStorage cache hit: main/notice.json`);
        return parsed.data;
      }
    }

    // 2. 번들에 포함된 데이터 반환 (네트워크 요청 없음!)
    console.log(`✅ Bundle cache hit (0ms): main/notice.json`);
    return noticeCache.data as any;
  } catch (error) {
    console.error(`❌ Cache load error for main/notice.json:`, error);
    return null;
  }
}

/**
 * Notice 데이터 동기 캐시 로드 (번들에 포함됨)
 */
export function loadNoticeCacheSync(): Array<{ id: number; title: string; content: string; date: string; }> | null {
  try {
    return noticeCache.data as any;
  } catch (error) {
    console.error(`❌ Sync cache load error for main/notice.json:`, error);
    return null;
  }
}

export async function loadYoutubeCache(): Promise<unknown | null> {
  try {
    // 1. localStorage 확인
    const localStorageKey = `cache:main/youtube.json`;
    const localCache = localStorage.getItem(localStorageKey);
    if (localCache) {
      const parsed = JSON.parse(localCache);
      console.log(`✅ LocalStorage cache hit: main/youtube.json`);
      return parsed.data;
    }

    // 2. 번들에 포함된 데이터 반환 (네트워크 요청 없음!)
    console.log(`✅ Bundle cache hit (0ms): main/youtube.json`);
    return youtubeCache.data;
  } catch (error) {
    console.error(`❌ Cache load error for main/youtube.json:`, error);
    return null;
  }
}

/**
 * Tier 데이터 캐시 로드
 */
export async function loadRerollTierCache(): Promise<unknown | null> {
  return loadFromCache<unknown>('tier/reroll.json');
}

export async function loadKeywordTierCache(): Promise<unknown | null> {
  return loadFromCache<unknown>('tier/keyword.json');
}
