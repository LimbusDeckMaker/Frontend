# AGENTS.md

AI 에이전트가 이 저장소에서 작업할 때 참고하는 가이드입니다. 사람용 소개는 [`README.md`](README.md)를 참고하세요.

> **코드 작업 전 [`frontend-convention.md`](frontend-convention.md)를 반드시 참조하세요.**
> 폴더 구조·네이밍·React/상태관리/API/타입 컨벤션의 SSOT입니다. 이 문서의 컨벤션 요약과 충돌 시 `frontend-convention.md`가 우선합니다.
> 컨벤션 기반 리팩토링 진행 상황은 [`REFACTORING.md`](REFACTORING.md) 참고.

## 프로젝트 개요

**단빵숲(BasLimbus)** — 게임 *림버스 컴퍼니* 정보 제공 웹 플랫폼입니다. 인격/에고 도감, 상세 정보, 티어표, 키워드 분류, 덱빌딩, 커뮤니티 게시판 등을 제공합니다.

- 서비스: https://baslimbus.info
- 이 저장소는 **프론트엔드**(Next.js)입니다. 별도 백엔드(Spring on Render)와 함께 동작하며, 일부 기능은 Next.js API Route로 직접 처리합니다.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| 상태 관리 | Zustand(전역 필터/동기화 상태), TanStack Query v5 + SWR(서버 데이터) |
| 스타일링 | Tailwind CSS 3, material-tailwind, shadcn/ui(new-york 스타일), framer-motion |
| 인증 | 백엔드(Spring) OAuth2 + `accessToken` 쿠키 (프론트는 `useAuth`로 `/auth/me` 조회) |
| 데이터/DB | 백엔드 API(axios). 프론트 서버는 DB에 직접 접근하지 않음 (`pg`는 `docs/dataRefine` 스크립트용 devDependency) |
| 이미지/CDN | Cloudflare R2 (`image.baslimbus.info`), CloudFront |
| 테스트/문서 | Vitest, Jest, Playwright, Storybook 10 |
| 배포 | Vercel |

## 명령어

```bash
npm run dev        # 개발 서버 (Turbopack)
npm run build      # 프로덕션 빌드
npm run start      # 프로덕션 서버
npm run lint       # ESLint (next/core-web-vitals + typescript + prettier)
npm run storybook  # Storybook (포트 6006)
```

데이터 수집/가공 스크립트 (자세한 내용은 [`docs/crawling/README.md`](docs/crawling/README.md)):

```bash
npm run crawling              # 나무위키 크롤링
npm run google-drive-crawler  # Google Drive 크롤링
npm run google-drive-sync     # Google Drive 동기화
npm run parse-identity-ai     # 인격 데이터 AI 파싱 (@anthropic-ai/sdk)
npm run parse-ego-ai          # 에고 데이터 AI 파싱
```

## 디렉터리 구조

```
src/
├── app/            # Next.js App Router (라우트 = 페이지)
│   ├── api/        # Next.js API Routes (auth, posts, dictionary 페이지네이션, image-proxy)
│   ├── identity/   # 인격 도감(목록 + [id] 상세)
│   ├── ego/        # 에고 도감(목록 + [id] 상세)
│   ├── tier/       # 리세 티어표
│   ├── keyword/    # 키워드별 인격표
│   ├── deck/       # 덱빌딩
│   ├── building/   # 인격 분류
│   ├── passive/    # 패시브 도감
│   ├── admin/      # 관리자 페이지
│   └── layout.tsx  # 루트 레이아웃(Header/Footer/Provider/메타데이터)
├── api/            # 서버 데이터 호출 모듈(axios) + queryClient
├── components/     # 도메인별 컴포넌트 (dictionary, detail, deck, tier, building, main, admin, event)
├── ui/             # 재사용 UI 프리미티브(Button, Card, Input, Dialog, ...)
├── zustand/        # 전역 상태(도메인별 store: useIdentityFilterStore 등)
├── hooks/          # 커스텀 훅
├── lib/            # db, 캐시, 쿼리 빌더, 유틸
├── constants/      # 정적 데이터(JSON: 인격/에고/키워드/소속 등) 및 상수
├── interfaces/     # 도메인 타입(ego, identity, passive, search, ...)
├── types/          # 전역 타입
└── scripts/        # 크롤링/AI 파싱 스크립트(Node)
```

경로 별칭: `@/*` → `src/*` (예: `@/components`, `@/ui`, `@/lib/utils`).

## 핵심 아키텍처 패턴

- **데이터 페칭**: `src/api/*.api.ts` 모듈이 axios로 호출을 캡슐화하고, 컴포넌트는 TanStack Query(또는 SWR)로 소비합니다. QueryClient는 `src/providers/QueryProvider`로 주입됩니다.
- **전역 상태(Zustand)**: `src/zustand/`에 도메인별 store가 분리되어 있습니다 — `useIdentityFilterStore`/`useEgoFilterStore`/`usePassiveFilterStore`(도감 필터 옵션), `useSyncStore`(상세 페이지 동기화 단계). 서버 상태(로딩/에러)는 store가 아닌 TanStack Query가 담당합니다.
- **DB**: 프론트 서버는 DB에 직접 접근하지 않습니다. 리뷰 게시판(`/api/posts`)도 `next.config.ts` rewrites로 백엔드가 처리합니다. `pg`는 `docs/dataRefine` 스크립트 전용 devDependency입니다.
- **인증**: 백엔드 Spring OAuth2. `next.config.ts` rewrites가 `/oauth2`·`/login/oauth2`·`/auth`·`/api/posts`를 `BACKEND_URL`로 프록시하고, 프론트는 `useAuth`(`src/hooks/useAuth.ts`)로 로그인 상태를 읽는다. 상세는 [`Login.md`](Login.md).
- **정적 게임 데이터**: 다수의 게임 데이터가 `src/constants/*.json`(인격/에고/키워드/소속/수감자 등)에 빌드타임 데이터로 존재합니다.
- **이미지**: `next.config.ts`의 `remotePatterns`에 허용된 호스트만 사용. `images.unoptimized: true`이며 CDN 캐싱 헤더가 설정되어 있습니다.

## 코드 컨벤션

- **Prettier**(`.prettierrc.json`): 큰따옴표, 세미콜론 사용, `printWidth` 80, 들여쓰기 2칸, `trailingComma: es5`, 항상 화살표 함수 괄호. `prettier-plugin-tailwindcss`로 클래스 정렬.
- **ESLint**: `next/core-web-vitals`, `next/typescript`, `prettier`, storybook 규칙. 커밋 전 `npm run lint` 통과 확인.
- **TypeScript**: `strict: true`. 도메인 타입은 `src/interfaces`에 정의해 재사용. `any` 사용 시 사유 주석 필수.
- 컴포넌트는 도메인 폴더(`src/components/<도메인>`)에, 범용 프리미티브는 `src/ui`에 배치.

### 네이밍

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

- 이벤트 핸들러 내부: `handleXxx` / props 콜백: `onXxx`
- 배열: 복수형 (`users`) / Map: `xxxByYyy`

## Git 컨벤션

### 브랜치

| 목적 | 이름 |
|------|------|
| 프로덕션 | `main` |
| 개발 서버 | `dev` |
| 기능 추가 | `feat-<이름>` |
| 일반 수정/문서 | `docs-<이름>` |
| 리팩토링 | `refactor-<이름>` |

### 커밋 메시지

```
<type>: <요약>
```

| type | 용도 |
|------|------|
| `feat` | 새 기능 |
| `fix` | 버그 수정 |
| `docs` | 문서·텍스트 수정 |
| `refactor` | 동작 변경 없는 코드 정리 |
| `style` | 포맷·CSS 변경 |
| `chore` | 빌드·설정·패키지 |

## 환경 변수

`.env.local.example` 참고:

```
NEXT_PUBLIC_CDN_URL="https://image.baslimbus.info"
NEXT_PUBLIC_API_URL="https://baslimbus.onrender.com"
```

추가로 프록시 대상(`BACKEND_URL`), 크롤링 스크립트용 DB 접근(`DATABASE_URL`), AI 파싱(Anthropic API key), Google Drive 스크립트용 자격 증명 등이 필요할 수 있습니다. 자세한 내용은 [`docs/crawling/environment.md`](docs/crawling/environment.md) 참고.

## 데이터 파이프라인

게임 데이터는 외부 소스에서 수집 → 가공 → `src/constants` 반영 흐름을 거칩니다. 단계별 문서:

- 크롤링/동기화/AI 파싱: [`docs/crawling/`](docs/crawling/README.md)
- 데이터 정제 워크플로우: [`docs/dataRefine/`](docs/dataRefine/)
- DB 마이그레이션 SQL: [`docs/migrations/`](docs/migrations/)
- 게시판 설계: [`docs/identity-board.md`](docs/identity-board.md)

## 데이터 분석

- GA 로그 설명서: [`docs/analytics/ga-event-guide.md`](docs/analytics/ga-event-guide.md) — 이벤트를 추가·변경하면 함께 갱신
- GA 이벤트 수집 기획안: [`docs/analytics/ga-event-plan-v2.md`](docs/analytics/ga-event-plan-v2.md)
- GA 상세 페이지 이벤트 기획 (미구현): [`docs/analytics/ga-event-plan-detail.md`](docs/analytics/ga-event-plan-detail.md)

## 작업 시 주의사항

- **게임 데이터/저작권**: 모든 게임 데이터의 권리는 프로젝트 문 및 저작권자 소유입니다. 데이터를 임의로 변경/공개하지 마세요.
- **이미지 호스트 추가** 시 `next.config.ts`의 `remotePatterns`에도 등록해야 로드됩니다.
- 새 라우트는 App Router 규칙(`src/app/<경로>/page.tsx`)을 따릅니다.
- 새 서버 데이터 호출은 기존 패턴대로 `src/api/*.api.ts`에 추가하고 TanStack Query로 소비하세요.
- 전역 필터/동기화 동작을 건드릴 때는 `src/zustand/`의 도메인별 store(`useIdentityFilterStore` 등) 인터페이스를 깨지 않도록 주의하세요. 필터 옵션 타입은 `src/interfaces/*`가 SSOT입니다.
