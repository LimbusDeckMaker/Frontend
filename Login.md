# Discord 로그인 — 백엔드(Spring OAuth2) 방식

> 이전 방식(프론트 NextAuth 단독 구현)에서 백엔드 `/oauth2/authorization/discord`로 이전했다.
> 브랜치: `feat/discord-login-migration`. 백엔드 쪽 변경은 `Limbus-BackRepo`(`HANDOFF-discord-login.md`) 참고.

## 1. 구조

```
Browser(baslimbus.info) ──동일 출처 요청──► Next rewrites ──► Spring 백엔드
  /oauth2/**  /login/oauth2/**  /auth/**  /api/posts/**
```

- 브라우저는 **프론트 도메인으로만** 요청한다. 백엔드 주소는 클라이언트 코드에 없다.
- 백엔드가 내려주는 `Set-Cookie`(`accessToken`, HttpOnly)가 프록시를 통과해 `baslimbus.info` 호스트에 붙는다.
- 프론트 서버는 세션을 해석하지 않는다. 로그인 상태는 `GET /auth/me`로만 확인한다.

## 2. 로그인 흐름

1. 로그인 버튼 → `login()` → `window.location.assign("/oauth2/authorization/discord")` (전체 페이지 이동)
2. 백엔드가 Discord 인가 화면으로 302 (state 저장용 `JSESSIONID` 쿠키 포함)
3. Discord 동의 → `/login/oauth2/code/discord` (rewrite → 백엔드) 에서 코드 교환, 사용자 upsert, `accessToken` 쿠키 발급
4. 백엔드가 프론트(`FRONTEND_URL`)로 리다이렉트 → `useAuth`가 `/auth/me`로 사용자 정보 조회
5. 로그아웃: `POST /auth/logout` → 쿠키 만료 → `me` 쿼리를 `null`로 갱신

## 3. 프론트 구성

| 경로 | 역할 |
| --- | --- |
| `next.config.ts` | `rewrites()` — 위 4개 경로를 `BACKEND_URL`로 프록시 |
| `src/lib/backendUrl.ts` | `resolveBackendUrl(env)` — 프록시 대상 해석 (테스트 있음) |
| `src/api/authApi.ts` | `LOGIN_PATH`, `getMe()`(401 → `null`), `logout()` |
| `src/hooks/useAuth.ts` | TanStack Query 기반 `user / isAuthenticated / isLoading / login / logout` |
| `src/constants/queryKeys.ts` | `AUTH_KEYS.me` |
| `src/app/layout.tsx` | `QueryProvider`가 `Header` 포함 전체를 감쌈 (Header도 `useAuth` 사용) |
| `Header.tsx`, `ReviewInput.tsx`, `UserReviewCard.tsx` | `useAuth` 사용 |

리뷰 API(`/api/posts/**`)는 같은 경로 그대로 백엔드가 처리한다. `src/api/postsApi.ts`의 호출은 변하지 않았다.

## 4. API 계약

- `GET /auth/me` → `200 { id, username, avatarUrl, decorationUrl }`
  - `id`는 Discord ID(게시글 `author.id`와 같은 값). 프론트는 `avatarUrl`을 `avatar`로 정규화한다.
  - 쿠키 없음/위조/만료 → `401`
- `POST /auth/logout` → `204` + 만료 쿠키
- 인증 필요 경로에 비로그인으로 접근 → `401` (`ReviewInput`/`UserReviewCard`가 401이면 로그인 유도)

## 5. 환경변수

| 변수 | 용도 |
| --- | --- |
| `BACKEND_URL` | rewrites 대상. **서버 전용**(`NEXT_PUBLIC_` 금지). 운영 `https://baslimbus.onrender.com` |
| `NEXT_PUBLIC_USE_LOCAL_API=true` | `BACKEND_URL`이 비어 있으면 `NEXT_PUBLIC_LOCAL_API_URL`(기본 `http://localhost:8080`)을 프록시 대상으로 사용 |

- `rewrites()`는 **빌드 시점에 확정**된다. Docker/Railway 빌드에서는 `BACKEND_URL`을 build arg로 넘겨야 한다(`Dockerfile`의 `ARG BACKEND_URL`).
- `next.config.ts`를 바꾸거나 `BACKEND_URL`을 바꾸면 dev 서버를 재시작해야 한다.
- 제거된 변수: `AUTH_SECRET`, `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET`, `AUTH_TRUST_HOST`, `AUTH_URL`, `DATABASE_URL`(프론트 서버는 더 이상 DB에 접근하지 않음).

## 6. Discord Developer Portal

OAuth2 → Redirects에 다음이 등록돼 있어야 한다(백엔드 `redirect-uri` 환경변수와 일치):

```
http://localhost:3000/login/oauth2/code/discord
https://baslimbus.info/login/oauth2/code/discord
```

## 7. 알려진 동작 변화 / 한계

- 로그인 후 **항상 `FRONTEND_URL`(홈)** 으로 돌아온다. NextAuth는 로그인 전 페이지로 복귀했다.
- 컷오버 시 기존 NextAuth 세션 쿠키는 무효 → 모든 사용자 1회 재로그인.
- 아바타·닉네임은 JWT 발급 시점 값이다. 갱신은 재로그인 시에만 반영된다.
- 로컬 개발은 `Secure` 쿠키 + `http://localhost` 조합이라 브라우저(특히 Safari)에 따라 쿠키가 저장되지 않을 수 있다.
