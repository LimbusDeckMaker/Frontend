import { QueryClient } from "@tanstack/react-query";

const STALE_MS = 5 * 60 * 1000; // 5분
const GC_MS = 10 * 60 * 1000; // 10분

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_MS,
      gcTime: GC_MS,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: false,
    },
  },
});
