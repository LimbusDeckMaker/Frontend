/**
 * 인증 API — Discord 로그인은 백엔드(Spring OAuth2)가 처리한다.
 * 모든 호출은 동일 출처(`next.config.ts` rewrites가 백엔드로 프록시)로 보내
 * 백엔드가 발급한 HttpOnly `accessToken` 쿠키가 baslimbus.info 호스트에 붙게 한다.
 */

import { ApiError, fetchInternal } from "./fetchClient";

/** 백엔드 Discord OAuth2 시작 경로 (브라우저 전체 이동으로 호출) */
export const LOGIN_PATH = "/oauth2/authorization/discord";

export interface AuthUser {
  /** Discord snowflake */
  id: string;
  username: string;
  avatar: string | null;
  decorationUrl: string | null;
}

/**
 * GET /auth/me 응답 (백엔드 MeResponse). `id`는 discordId로 게시글 author.id와 같은 값.
 * 앱 내부에서는 `avatar`로 정규화한다. 일부 필드는 방어적으로 optional 처리.
 */
interface MeResponse {
  id?: string;
  username?: string;
  avatarUrl?: string | null;
  decorationUrl?: string | null;
}

const toAuthUser = (raw: MeResponse | undefined): AuthUser | null => {
  if (!raw?.id) return null;
  return {
    id: raw.id,
    username: raw.username ?? "",
    avatar: raw.avatarUrl ?? null,
    decorationUrl: raw.decorationUrl ?? null,
  };
};

// 쿠키 없음/위조/만료는 백엔드가 401로 응답한다. 403은 권한 문제이므로 비로그인으로 보지 않는다.
const isUnauthenticated = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 401;

/** 현재 로그인 사용자. 비로그인(401)이면 null, 그 외 실패는 던진다. */
export const getMe = async (): Promise<AuthUser | null> => {
  try {
    const me = await fetchInternal.get<MeResponse | undefined>("/auth/me", {
      cache: "no-store",
    });
    return toAuthUser(me);
  } catch (error) {
    if (isUnauthenticated(error)) return null;
    throw error;
  }
};

export const logout = (): Promise<void> =>
  fetchInternal.post<void>("/auth/logout");
