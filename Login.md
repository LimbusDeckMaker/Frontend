# 프로젝트 구현 계획

## 기술 스택

- Frontend/Backend: Next.js (App Router)
- 인증: Auth.js (NextAuth v5)
- Database: Supabase
- 배포: Vercel

## 구현 목표

별도 Node.js 서버 없이 Next.js API Routes만으로 Discord 로그인과 게시판 CRUD를 구현한다.

---

## 1. Discord 로그인 (Auth.js)

### 설치

- next-auth@beta 설치

### 구현 파일

- `auth.ts` — Auth.js 설정 (Discord Provider)
- `app/api/auth/[...nextauth]/route.ts` — OAuth 핸들러
- `middleware.ts` — 인증이 필요한 라우트 보호

### 기능 요구사항

- Discord OAuth2 로그인/로그아웃
- 로그인한 유저 정보(id, username, avatar)를 Supabase users 테이블에 upsert
- 세션은 JWT 방식으로 관리
- 미인증 상태에서 보호된 페이지 접근 시 로그인 페이지로 리다이렉트

### 환경변수

- DISCORD_CLIENT_ID
- DISCORD_CLIENT_SECRET
- AUTH_SECRET

---

## 2. Supabase 세팅

### 테이블 설계

users 테이블:

- id (uuid, primary key)
- discord_id (text, unique)
- username (text)
- avatar (text)
- created_at (timestamptz)

posts 테이블:

- id (uuid, primary key)
- title (text, not null)
- content (text, not null)
- author_id (uuid, foreign key → users.id)
- created_at (timestamptz)
- updated_at (timestamptz)

### 환경변수

- NEXT_PUBLIC_SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY

---

## 3. 게시판 CRUD (API Routes)

### 파일 구조

- `app/api/posts/route.ts` — GET(목록 조회), POST(글 작성)
- `app/api/posts/[id]/route.ts` — GET(단건 조회), PUT(수정), DELETE(삭제)

### 기능 요구사항

- GET /api/posts — 전체 글 목록 (로그인 불필요)
- GET /api/posts/[id] — 단건 조회 (로그인 불필요)
- POST /api/posts — 글 작성 (로그인 필요)
- PUT /api/posts/[id] — 글 수정 (본인만 가능)
- DELETE /api/posts/[id] — 글 삭제 (본인만 가능)
- 작성/수정/삭제는 서버에서 세션 확인 후 처리

---

## 4. 작업 순서

1. Auth.js 설치 및 Discord Provider 설정
2. Supabase 프로젝트 생성 및 테이블 생성 SQL 작성
3. Supabase 클라이언트 유틸 파일 작성 (`lib/supabase.ts`)
4. Discord 로그인 시 users 테이블 upsert 처리
5. 게시판 API Routes 작성 (CRUD 전체)
6. 환경변수 목록 정리 (.env.local.example 파일 생성)

---

## 참고사항

- Next.js App Router 기준으로 작성
- 서버 컴포넌트와 클라이언트 컴포넌트 구분 명확히 할 것
- Supabase 클라이언트는 service role key를 사용하는 서버 전용 클라이언트만 사용 (API Routes 내부에서만 호출)
- 현재 프론트엔드 코드는 건드리지 말고 API와 인증 로직만 먼저 구현

---

## 5. 프론트엔드 연동 파일 (기존 컴포넌트 수정)

기존 컴포넌트에 인증/CRUD 기능을 연동한다.
컴포넌트의 기존 UI와 구조는 최대한 유지하고, 기능 로직만 추가할 것.

---

### 5-1. Header.tsx (로그인/로그아웃)

경로: `src/components/main/layout_components/Header.tsx`

추가할 기능:

- Auth.js의 useSession()으로 로그인 상태 확인
- 비로그인 상태: "Discord로 로그인" 버튼 노출 → signIn("discord") 호출
- 로그인 상태: 유저 아바타 또는 username 노출 + 로그아웃 버튼 → signOut() 호출
- 세션 로딩 중에는 버튼 비활성화 또는 스켈레톤 처리

---

### 5-2. IdentityTabs.tsx (게시판 CRUD 진입점)

경로: `src/components/detail/identity/identityTab/IdentityTabs.tsx`

추가할 기능:

- 게시글 목록을 GET /api/posts로 fetch하여 표시
- 로그인 상태일 때 글 작성 버튼 노출
- 글 작성 시 POST /api/posts 호출
- 본인 글에만 수정/삭제 버튼 노출
- 수정 시 PUT /api/posts/[id] 호출
- 삭제 시 DELETE /api/posts/[id] 호출 후 목록 갱신

---

### 5-3. UserReviewCard.tsx (게시글 카드 UI)

경로: `src/components/detail/identity/identityTab/UserReviewCard.tsx`

추가할 기능:

- props로 게시글 데이터 수신 (title, content, author username, avatar, created_at)
- 로그인한 유저가 본인 글일 경우 수정/삭제 버튼 노출
- 수정 버튼 클릭 시 인라인 수정 폼 또는 모달로 전환
- 삭제 버튼 클릭 시 확인 후 DELETE 호출 → 부모 컴포넌트에 삭제 완료 콜백 전달

---

## 6. 컴포넌트 데이터 흐름 요약

IdentityTabs.tsx
└── 게시글 목록 fetch → 각 UserReviewCard에 props 전달
└── UserReviewCard.tsx
└── 수정/삭제 이벤트 → IdentityTabs로 콜백

Header.tsx (독립적)
└── 세션 상태에 따라 로그인/로그아웃 버튼 렌더링
