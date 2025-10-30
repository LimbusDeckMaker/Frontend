import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 오프라인 대응 설정
      retry: (failureCount, error) => {
        // 네트워크 에러는 재시도하지 않음
        if (error instanceof Error && error.message.includes('Failed to fetch')) {
          return false;
        }
        // 기타 에러는 최대 2회 재시도
        return failureCount < 2;
      },
      retryDelay: 1000, // 1초 간격으로 재시도
      staleTime: 5 * 60 * 1000, // 5분 동안 fresh로 간주
      gcTime: 10 * 60 * 1000, // 10분 동안 캐시 유지
      refetchOnWindowFocus: true, // 포커스 시 재검증
      refetchOnReconnect: true, // 재연결 시 재검증
    },
  },
});
