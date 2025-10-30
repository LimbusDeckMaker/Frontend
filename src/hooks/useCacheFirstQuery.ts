import { useQuery, QueryKey, UseQueryOptions } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { isCacheEqual, updateCache } from '@/utils/cacheUtils';

interface CacheFirstQueryOptions<T> {
  queryKey: QueryKey;
  apiFn: () => Promise<T>;
  cacheLoader: () => Promise<T | null>;
  cachePath: string;
  queryOptions?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>;
}

/**
 * 캐시 우선 쿼리 훅
 * 1. 캐시 데이터로 즉시 렌더링
 * 2. 백그라운드에서 API 호출
 * 3. 데이터 비교 후 변경된 경우에만 갱신 및 리렌더링
 */
export function useCacheFirstQuery<T>({
  queryKey,
  apiFn,
  cacheLoader,
  cachePath,
  queryOptions = {},
}: CacheFirstQueryOptions<T>) {
  const [cachedData, setCachedData] = useState<T | null>(null);

  // 초기 캐시 로드
  useEffect(() => {
    cacheLoader().then(data => {
      if (data) {
        setCachedData(data);
      }
    });
  }, [cacheLoader]);

  const query = useQuery<T>({
    queryKey,
    queryFn: async () => {
      try {
        // API 호출
        const freshData = await apiFn();
        
        // 캐시 데이터와 비교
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
        if (cachedData) {
          return cachedData;
        }
        throw error;
      }
    },
    // 캐시 데이터로 초기 렌더링
    placeholderData: cachedData || undefined,
    // 항상 백그라운드에서 재검증
    staleTime: 0,
    // 재시도 설정 (서버 다운 시 빠른 폴백)
    retry: 1,
    retryDelay: 1000,
    ...queryOptions,
  });

  return query;
}
