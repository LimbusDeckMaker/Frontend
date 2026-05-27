# Discord 로그인 — 프론트엔드 단독 구현

작성일: 2026-05-27
대상: 프론트엔드 / 백엔드 팀 공유용

## 1. 개요

기존 구현은 Spring 백엔드(`Limbus-BackRepo`)가 Discord OAuth2 전체 흐름을 처리하고 JWT(access/refresh) 토큰을 발급해서 프론트엔드로 넘기는 구조였다. 다음 문제가 있었다:

1. `OAuth2SuccessHandler`가 토큰을 표준 `Set-Cookie`가 아닌 임의 헤더 이름으로 응답에 추가 → 브라우저가 쿠키로 인식 못함
2. 리다이렉트 대상이 프론트엔드가 아니라 백엔드 자기 자신(`https://baslimbus.onrender.com/`) → 사용자가 "OK" 헬스체크 화면을 보게 됨
3. `JwtAuthenticationFilter`는 쿠키가 아닌 `Authorization` 헤더만 검사 → 쿠키와 헤더가 어긋남
4. 프론트/백 도메인이 분리(`baslimbus.info` ↔ `*.onrender.com`)되어 있어 쿠키 공유 자체가 불가능 (PSL상 별개 사이트)

결국 백엔드는 사용자를 DB에 저장하지만, 프론트엔드는 그 결과를 받을 길이 없는 상태였다. 백엔드 수정안은 `discord-oauth2-backend-guide.md`에 정리해 두었으나, **백엔드 손대지 않고 프론트엔드에서만 로그인을 완결**하기 위해 NextAuth 기반으로 옮겼다.

## 2. 왜 NextAuth(Auth.js v5)인가

| 비교 | 직접 구현 | NextAuth |
| --- | --- | --- |
| Discord OAuth2 흐름 | 직접 fetch + PKCE 처리 | `Discord({...})` 한 줄로 끝 |
| state·PKCE·콜백 라우트 | 직접 구현 | 자동 (`/api/auth/callback/discord`) |
| JWT 발급·검증·만료 처리 | 직접 구현 (`jose` 등) | `AUTH_SECRET`만 주면 처리 |
| 세션 쿠키 (`HttpOnly`, `Secure`, `SameSite`) | 직접 설정 | 자동 |
| 클라이언트에서 세션 조회 | 직접 hook | `useSession()` 기본 제공 |
| 운영 도메인 분리 | 도메인·쿠키 설계 필요 | 단일 Next.js 도메인이므로 무관 |

이미 `package.json`에 `next-auth ^5.0.0-beta.31`이 들어있어 별도 패키지 설치 없이 진행 가능했다. Discord 외 다른 provider(Google 등) 추가도 한 줄로 가능하다.

## 3. 왜 refresh_token을 안 쓰나

백엔드 코드는 `access_token`(JWT, 1일)과 `refresh_token`(JWT, 14일)을 따로 발급하고, refresh_token의 `jti`를 `baslimbus.refresh_token` 테이블에 저장하는 구조였다. 이를 NextAuth로 대체하면서 다음 이유로 refresh_token을 사용하지 않는다.

1. **NextAuth의 JWT 세션 전략이 토큰 갱신을 내부적으로 처리한다.**
   - 매 요청마다 NextAuth가 JWT 쿠키를 검증하고, 만료가 가까워지면 자동으로 새로 발급해 다시 쿠키에 심는다.
   - 별도의 refresh 엔드포인트, refresh 호출 로직, 토큰 저장소가 필요 없다.
2. **DB 상태 불필요 → 단순성·확장성 이득.**
   - refresh_token 테이블은 본질적으로 "발급된 토큰 목록"이라는 상태. 이걸 없애면 stateless가 되어 어떤 서버 인스턴스에서도 동일하게 동작한다.
   - 만료된 토큰 정리, 사용자별 토큰 개수 제한 등의 부수 로직도 불필요.
3. **NextAuth JWT 쿠키는 `HttpOnly` + `SameSite` 기본 적용이라 XSS·CSRF 측면 안전성 충분.**
   - access/refresh 분리의 보안 이득은 주로 토큰 탈취 시 단기 access만 피해가 가는 시나리오인데, NextAuth는 쿠키 자체가 안전 영역에 있어서 이 시나리오의 발생 가능성이 낮다.
4. **백엔드와 마이그레이션 호환성도 유지된다.**
   - `baslimbus.user` 테이블은 백엔드 스키마 그대로 사용 (discord_id, avatar, role, created_dt).
   - `baslimbus.refresh_token` 테이블은 손대지 않고 그대로 둔다 — 만약 추후 백엔드가 다시 동작해야 한다면 그쪽에서 재사용 가능.

## 4. 로그인 흐름

```
[유저] Header의 "로그인" 버튼 클릭
      ↓ signIn('discord')
[NextAuth] /api/auth/signin/discord → Discord 인가 URL로 리다이렉트
      ↓
[Discord] 동의 화면 → 동의
      ↓ code, state
[NextAuth] /api/auth/callback/discord (자동 처리)
      ├─ Discord 토큰 교환 (PKCE)
      ├─ Discord /users/@me 호출
      ├─ providers/discord의 profile() 콜백
      │     → id, username, avatar URL, decoration URL 정규화
      ├─ signIn() 콜백
      │     → baslimbus."user" UPSERT (ON CONFLICT discord_id)
      ├─ jwt() 콜백
      │     → JWT에 discordId, username, avatar, decorationUrl 주입
      └─ session() 콜백
            → 클라이언트에서 useSession()으로 받을 형태로 가공
      ↓ HttpOnly JWT 쿠키 + 원래 페이지로 리다이렉트
[유저] Header에 사용자 이름/아바타 표시
```

## 5. 구현 파일

| 경로 | 역할 |
| --- | --- |
| `src/auth.ts` | NextAuth 인스턴스 설정 — Discord provider, profile/signIn/jwt/session 콜백 |
| `src/app/api/auth/[...nextauth]/route.ts` | NextAuth route handler (GET/POST 위임) |
| `src/types/next-auth.d.ts` | Session/JWT 타입 확장 (`decorationUrl`, `discordId` 등) |
| `src/lib/db.ts` | `pg` Pool — Supabase의 `baslimbus` DB에 직결, `search_path=baslimbus` 고정 |
| `src/components/main/layout_components/AuthSessionProvider.tsx` | `<SessionProvider>` 클라이언트 래퍼 |
| `src/app/layout.tsx` | `AuthSessionProvider`로 트리 감싸기 |
| `src/components/main/layout_components/Header.tsx` | 로그인/로그아웃 버튼, 아바타·이름 표시 |

### 제거 완료

NextAuth 전환으로 다음 백엔드 OAuth 잔재 파일들을 제거함:
- `src/zustand/authStore.ts` — Zustand로 토큰·유저 관리하던 store
- `src/api/auth.api.ts` — `DISCORD_LOGIN_URL` 상수
- `src/utils/jwt.ts` — access token 페이로드 디코더
- `src/app/oauth2/callback/page.tsx` — 백엔드 리다이렉트 수신 페이지

## 6. 환경변수 (`.env.local`)

```env
# Next.js → Supabase baslimbus DB (서버 전용)
DATABASE_URL=postgresql://<user>:<password>@aws-1-ap-northeast-1.pooler.supabase.com:6543/baslimbus

# NextAuth
AUTH_SECRET=<openssl rand -base64 32 결과>
AUTH_TRUST_HOST=true          # Vercel 외 배포에서 필수

# Discord OAuth (Auth.js가 자동 인식)
AUTH_DISCORD_ID=<Discord App Client ID>
AUTH_DISCORD_SECRET=<Discord App Client Secret>
```

- `AUTH_DISCORD_ID/SECRET`은 Auth.js의 컨벤션으로, `Discord()` provider에 인자 없이 넘겨도 자동으로 이 환경변수를 읽는다.
- `DATABASE_URL`은 백엔드 .env의 JDBC URL을 변환한 것 (앞의 `jdbc:` 제거, `?user=...&password=...` 형식 대신 standard URI 형식).

## 7. Discord Developer Portal 설정

OAuth2 → Redirects에 다음 두 줄 등록:

```
http://localhost:3000/api/auth/callback/discord
https://baslimbus.info/api/auth/callback/discord
```

> 백엔드용 `/login/oauth2/code/discord`와는 별도 경로다. 두 시스템이 공존한다면 모두 등록하면 된다.

## 8. DB 스키마 (변경 없음)

기존 백엔드 스키마(`baslimbus.user`)를 그대로 사용한다. NextAuth의 `signIn` 콜백에서 다음 UPSERT를 실행:

```sql
INSERT INTO "user" (discord_id, avatar, role, created_dt)
     VALUES ($1, $2, 'ROLE_USER', CURRENT_DATE)
ON CONFLICT (discord_id)
DO UPDATE SET avatar = EXCLUDED.avatar
```

- `discord_id`의 UNIQUE 제약이 있어야 ON CONFLICT가 동작 (백엔드 `User.java`에 `unique=true`로 이미 설정됨).
- 매 로그인 시 avatar만 최신화. role과 created_dt는 최초 가입 시 한 번만 기록.

## 9. 컴포넌트에서 세션 사용

### 클라이언트 컴포넌트

```tsx
'use client';
import { useSession, signIn, signOut } from 'next-auth/react';

export function LoginButton() {
  const { data: session } = useSession();
  if (session?.user) {
    return <button onClick={() => signOut()}>로그아웃 ({session.user.name})</button>;
  }
  return <button onClick={() => signIn('discord')}>Discord로 로그인</button>;
}
```

세션 타입은 다음과 같다 (`src/types/next-auth.d.ts`):
```ts
interface Session {
  user: {
    id: string;             // Discord snowflake
    name: string | null;    // Discord username
    image: string | null;   // Discord avatar URL
    decorationUrl: string | null;
  };
  expires: string;
}
```

### 서버 컴포넌트 / Route Handler

```ts
import { auth } from '@/auth';

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response('Unauthorized', { status: 401 });
  // session.user.id 등 사용
}
```

## 10. 한계와 후속 작업

- **현재는 익명 → 로그인 1:1 단방향만 처리.** 계정 연동(이미 다른 provider로 가입한 계정과 Discord 연결), 탈퇴 처리 등은 별도 작업 필요.
- **권한(role) 변경 UI 없음.** 모두 `ROLE_USER`로 가입. 관리자 부여는 DB 직접 수정.
- **세션 만료 시간**: NextAuth 기본값(30일). 필요 시 `auth.ts`의 `session.maxAge`로 조정.
- **백엔드 OAuth 코드는 그대로 있음.** 추후 사용 안 할 거면 `OAuth2SuccessHandler` 등을 정리해도 되지만, 일단 건드리지 않았다.

## 부록 — 백엔드와의 책임 분담 (참고용)

이전:
- 백엔드: Discord OAuth, JWT 발급, refresh 관리, user DB, refresh_token DB
- 프론트: 로그인 버튼 → 백엔드로 리다이렉트

현재:
- 프론트: Discord OAuth (NextAuth), JWT 세션 쿠키, user DB upsert
- 백엔드: (로그인 관련) 사용 안 함

백엔드 API 호출 시 인증이 필요한 엔드포인트가 있다면, 프론트 Route Handler에서 NextAuth 세션을 검증한 뒤 자체 토큰을 만들어 백엔드로 전달하거나, 백엔드를 같은 도메인 안으로 옮겨 NextAuth 쿠키를 공유하는 방식이 필요하다. (현재 추가 인증이 필요한 백엔드 API는 글쓰기 한 개뿐 — `SecurityConfig.java:40`의 `/api/post`)
