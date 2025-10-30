import { useQuery, QueryKey, UseQueryOptions } from '@tanstack/react-query';
import { isCacheEqual, updateCache } from '@/utils/cacheUtils';
import { toast } from 'react-toastify';

interface CacheFirstQueryOptions<T> {
  queryKey: QueryKey;
  apiFn: () => Promise<T>;
  cacheLoader: () => Promise<T | null>;
  syncCacheLoader?: () => T | null; // 동기 캐시 로더 (옵션)
  cachePath: string;
  queryOptions?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>;
  showNetworkError?: boolean; // 네트워크 에러 토스트 표시 여부 (기본: true)
}

/**
 * HTTP 상태 코드에 따른 에러 분류
 */
function getErrorType(error: any): {
  type: 'server' | 'client' | 'network';
  status?: number;
  message: string;
} {
  // Response 객체에서 status 추출
  const status = error?.response?.status || error?.status;
  
  if (status) {
    if (status >= 500) {
      return {
        type: 'server',
        status,
        message: `서버 오류가 발생했습니다 (${status})`,
      };
    } else if (status >= 400) {
      return {
        type: 'client',
        status,
        message: status === 401 
          ? '인증이 필요합니다' 
          : status === 403 
          ? '접근 권한이 없습니다'
          : status === 404
          ? '요청한 데이터를 찾을 수 없습니다'
          : `요청 오류가 발생했습니다 (${status})`,
      };
    }
  }
  
  // 네트워크 에러
  return {
    type: 'network',
    message: '서버 연결에 실패했습니다',
  };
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
  showNetworkError = true,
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
          updateCache(cachePath, freshData);
        }
        
        return freshData;
      } catch (error) {
        const errorInfo = getErrorType(error);
        const cachedData = await cacheLoader();
        
        if (cachedData) {
          // 캐시가 있는 경우: 에러 타입별 토스트 + 캐시 사용
          if (showNetworkError && typeof window !== 'undefined') {
            const toastMessage = `${errorInfo.message}. 캐시된 데이터를 사용합니다.`;
            
            if (errorInfo.type === 'server') {
              toast.error(toastMessage, {
                position: 'top-right',
                autoClose: 4000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
              });
            } else if (errorInfo.type === 'client') {
              toast.warning(toastMessage, {
                position: 'top-right',
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
              });
            } else {
              toast.error(toastMessage, {
                position: 'top-right',
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
              });
            }
          }
          return cachedData;
        }
        
        // 캐시도 없고 API도 실패한 경우
        if (showNetworkError && typeof window !== 'undefined') {
          const criticalMessage = `${errorInfo.message}. 데이터를 불러올 수 없습니다.`;
          
          toast.error(criticalMessage, {
            position: 'top-right',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
          });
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
