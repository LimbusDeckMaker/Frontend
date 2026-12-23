"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMe, logout as logoutApi, LOGIN_PATH } from "@/api/authApi";
import { AUTH_KEYS, POST_KEYS } from "@/constants/queryKeys";
import { QUERY_GC_TIME, QUERY_STALE_TIME } from "@/constants/cacheTime";

/**
 * 백엔드 세션(`accessToken` HttpOnly 쿠키) 기반 로그인 상태.
 * - `isLoading`: 최초 `/auth/me` 확인 중 (NextAuth `status === "loading"` 대응)
 * - `login`: 백엔드 Discord OAuth2로 전체 페이지 이동
 */
export const useAuth = () => {
  const queryClient = useQueryClient();

  const { data: user = null, isPending } = useQuery({
    queryKey: AUTH_KEYS.me,
    queryFn: getMe,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const { mutate: logout } = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      queryClient.setQueryData(AUTH_KEYS.me, null);
      // 게시글 목록의 isOwner 등 뷰어 기준 값을 비로그인 상태로 다시 받는다
      queryClient.invalidateQueries({ queryKey: POST_KEYS.all });
    },
    // 실패 시 쿠키가 남아 있을 수 있으므로 서버 기준으로 다시 확인
    onError: () => queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me }),
  });

  const login = useCallback(() => {
    window.location.assign(LOGIN_PATH);
  }, []);

  return {
    user,
    isAuthenticated: user !== null,
    isLoading: isPending,
    login,
    logout,
  };
};
