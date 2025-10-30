import { useQuery, QueryKey, UseQueryOptions } from '@tanstack/react-query';
import { isCacheEqual, updateCache } from '@/utils/cacheUtils';

interface CacheFirstQueryOptions<T> {
  queryKey: QueryKey;
  apiFn: () => Promise<T>;
  cacheLoader: () => Promise<T | null>;
  syncCacheLoader?: () => T | null; // 동기 캐시 로더 (옵션)
  cachePath: string;
  queryOptions?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>;
}

/**
 * 캐시 우선 쿼리 훅
 * 1. 동기 캐시 데이터로 즉시 렌더링 (SSR/CSR 모두 지원)
 * 2. 백그라운드에서 API 호출
 * 3. 데이터 비교 후 변경된 경우에만 갱신 및 리렌더링
 */
export function useCacheFirstQuery<T>({
  queryKey,
  apiFn,
  cacheLoader,
  syncCacheLoader,
  cachePath,
  queryOptions = {},
}: CacheFirstQueryOptions<T>) {
  // 동기 캐시 로더가 있으면 즉시 실행 (SSR/CSR 모두 동작)
  const initialCachedData = syncCacheLoader ? syncCacheLoader() : null;
  
  const query = useQuery<T>({
    queryKey,
    queryFn: async () => {
      try {
        // 1. 비동기 캐시 로더로 최신 캐시 확인
        const cachedData = await cacheLoader();
        
        // 2. API 호출
        const freshData = await apiFn();
        
        // 3. 캐시 데이터와 비교
        if (cachedData && !isCacheEqual(cachedData, freshData)) {
          console.log(`🔄 Data changed - updating cache: ${cachePath}`);
          updateCache(cachePath, freshData);
        } else if (cachedData) {
          console.log(`✅ Data unchanged: ${cachePath}`);
        }
        
        return freshData;
      } catch (error) {
        console.warn(`⚠️ API failed, using cache: ${cachePath}`, error);
        // API 실패 시 캐시 반환
        const cachedData = await cacheLoader();
        if (cachedData) {
          console.log(`✅ Using cached data`);
          return cachedData;
        }
        throw error;
      }
    },
    // 동기 캐시 데이터로 즉시 렌더링 (SSR 지원)
    // placeholderData 타입 불일치 방지를 위해 안전 단언
    placeholderData: (initialCachedData || undefined) as any,
    // 항상 백그라운드에서 재검증
    staleTime: 0,
    // 재시도 설정 (서버 다운 시 빠른 폴백)
    retry: 1,
    retryDelay: 1000,
    ...queryOptions,
  });

  return query;
}
