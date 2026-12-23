# CLAUDE.md — Frontend

> **코드 작업 전 [`frontend-convention.md`](frontend-convention.md)를 반드시 참조하세요.**
> 폴더 구조·네이밍·React/상태관리/API/타입 컨벤션의 SSOT입니다. 이 문서는 요약본이며, 충돌 시 `frontend-convention.md`가 우선합니다.
> 리팩토링 진행 상황은 [`REFACTORING.md`](REFACTORING.md) 참고.

## Stack

Next.js App Router · TypeScript · Tailwind CSS · Zustand · TanStack Query · shadcn/ui

---

## Git Convention

### Branch

| 목적 | 이름 |
|------|------|
| 프로덕션 | `main` |
| 개발 서버 | `dev` |
| 기능 추가 | `feat-<이름>` |
| 일반 수정/문서 | `docs-<이름>` |
| 리팩토링 | `refactor-<이름>` |

### Commit Message

```
<type>: <요약>

<본문 — 선택>
```

| type | 용도 |
|------|------|
| `feat` | 새 기능 |
| `fix` | 버그 수정 |
| `docs` | 문서·텍스트 수정 |
| `refactor` | 동작 변경 없는 코드 정리 |
| `style` | 포맷·CSS 변경 |
| `chore` | 빌드·설정·패키지 |

---

## 폴더 구조

```
src/
├─ app/           # Next.js App Router (라우팅 + Route Handler)
├─ components/    # 도메인별 UI 컴포넌트
├─ ui/            # 재사용 순수 UI 프리미티브 (도메인 비의존)
├─ api/           # 백엔드 fetch 래퍼 + queryClient.ts
├─ hooks/         # 커스텀 훅
├─ zustand/       # 전역 상태 (도메인별 store: useIdentityFilterStore, useEgoFilterStore, usePassiveFilterStore, useSyncStore)
├─ interfaces/    # 도메인 타입
├─ types/         # 비도메인 타입
├─ constants/     # 정적 JSON + 상수
├─ lib/           # 쿼리 빌더 등 유틸
└─ utils/         # 이미지 경로 헬퍼, 이름 파서
```

---

## 네이밍

| 대상 | 규칙 |
|------|------|
| 변수/함수 | `camelCase` |
| boolean | `is/has/can` prefix |
| 컴포넌트/타입/인터페이스 | `PascalCase` |
| enum | `PascalCase` |
| const object/primitive 상수 | `UPPER_SNAKE` |
| pathname | `kebab-case` |
| 파일명 tsx (컴포넌트) | `PascalCase.tsx` |
| 파일명 ts (훅·유틸·store 등) | `camelCase.ts` |
| 폴더명 | `kebab-case` |

- 이벤트 핸들러 내부 구현: `handleXxx` / props 콜백: `onXxx`
- 배열: 복수형 (`users`) / Map: `xxxByYyy` 패턴

---

## TypeScript

- `any` 사용 가능 — 사유 주석 필수
- 미사용 변수 경고 유지
- 타입: `interfaces/` (도메인) vs `types/` (비도메인) 구분

---

## 상태 관리

- 서버 상태: TanStack Query (`queryKey` 배열, `staleTime`/`gcTime` 명시)
- 클라이언트 상태: Zustand (전역 최소화, store 단일 책임)

---

## 이미지

- CDN: `NEXT_PUBLIC_CDN_URL` (Cloudflare R2)
- 경로 헬퍼: `src/utils/`
- `next.config.ts` — `unoptimized: true`

---

## 폰트

- 폰트 적용 시 **`src/app/globals.css`에 정의된 유틸 클래스**를 사용한다. Tailwind 기본 `font-*` + `font-bold` 조합 임의 사용 금지.
- Pretendard 굵기별 클래스 (globals.css `@layer` 정의): `font-pretendard-thin/extralight/light/regular/medium/semibold/bold/extrabold/black`
  - 예: Pretendard Bold → `font-pretendard-bold` (❌ `font-pretendard font-bold`)
- 그 외 폰트 패밀리는 `tailwind.config.ts` `fontFamily`: `font-sans`(GmarketMedium) · `font-sansBold` · `font-sansLight` · `font-title`(KOTRA) · `font-content`(SCDream5) 등.
- 새 폰트/굵기 필요 시 globals.css `@font-face` + `@layer` 클래스 먼저 추가 후 사용.
- **Pretendard**: jsDelivr dynamic-subset CDN (`layout.tsx` `<head>` 참조) — 로컬 OTF 파일 불필요.
- **그 외 7종 폰트**: `public/fonts/*.woff2` subset 파일 사용. 새 글리프 필요 시 `python src/scripts/subset-fonts.py` 재실행.

---

## 환경 변수

```
NEXT_PUBLIC_CDN_URL   # Cloudflare R2 이미지 CDN
NEXT_PUBLIC_API_URL        # Spring 백엔드 base URL (운영)
NEXT_PUBLIC_USE_LOCAL_API  # "true"면 NEXT_PUBLIC_LOCAL_API_URL 사용 (.env.local, 기본 false)
NEXT_PUBLIC_LOCAL_API_URL  # 로컬 백엔드 URL (예: http://localhost:8080)
BACKEND_URL                # 서버 전용. rewrites 프록시 대상(로그인 /oauth2·/auth, 리뷰 /api/posts). 빌드 시점 확정, 상세는 Login.md
```

API base URL은 `src/api/apiBaseUrl.ts`의 `API_BASE_URL` 하나로 해석한다.
