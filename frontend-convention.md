<aside>

> 목표

- 읽자마자 역할이 드러나는 구조
- 네이밍만 봐도 책임이 추론되는 코드
- React / 상태관리 / API / 타입 사용 방식의 일관성 확보
  >
  </aside>

# 1. 폴더 & 파일 구조

```markdown
/ (Project Root)
├─ src/
│ ├─ app/ # Next.js App Router (라우팅 + Route Handler)
│ │ ├─ api/ # Route API (dictionary, image-proxy). 인증·리뷰는 rewrites로 백엔드 프록시
│ │ ├─ identity/ # /identity, /identity/[id]
│ │ ├─ ego/ # /ego, /ego/[id]
│ │ ├─ tier/ # /tier
│ │ ├─ keyword/ # /keyword
│ │ ├─ building/ # /building
│ │ ├─ deck/ # /deck
│ │ ├─ passive/ # /passive
│ │ ├─ admin/ # /admin (백오피스)
│ │ ├─ aprilFool/ # 이벤트 페이지
│ │ ├─ layout.tsx # 루트 레이아웃
│ │ ├─ page.tsx # 루트 페이지
│ │ ├─ globals.css
│ │ ├─ sitemap.ts / robots.ts / manifest.json
│ ├─ components/ # 도메인별 UI 컴포넌트
│ │ ├─ dictionary/ # 인격/에고 도감
│ │ ├─ detail/ # 상세 페이지
│ │ ├─ tier/ # 티어표
│ │ ├─ building/ # 인격 분류
│ │ ├─ deck/ # 덱빌딩
│ │ ├─ main/ # 메인 페이지
│ │ ├─ admin/ # 관리자
│ │ └─ event/ # 이벤트
│ ├─ ui/ # 재사용 가능한 순수 UI 프리미티브 (도메인 비의존)
│ │ ├─ Button/ Card/ Input/ Switch/ Tags/ Toggle/
│ │ ├─ layout/ system/ assets/
│ │ └─ Dialog.tsx / Slider.tsx / Tooltip.tsx / Sonner.tsx 등
│ ├─ api/ # 백엔드 API fetch 래퍼 (엔드포인트별 캐시 튜닝)
│ │ ├─ authApi.ts # 로그인 API (getMe, logout, LOGIN_PATH) — Login.md 참고
│ │ └─ queryClient.ts # TanStack Query client
│ ├─ hooks/ # 커스텀 훅 (useAuth.ts: 로그인 상태)
│ ├─ zustand/ # 전역 상태 관리 (store.ts)
│ ├─ interfaces/ # 도메인 타입 (Identity, Ego, EgoDetail, Passive 등)
│ ├─ types/ # 비도메인 타입 (게시글 Post/Author 등)
│ ├─ constants/ # 정적 데이터 JSON + 상수 (identityData, keyword, sinners 등)
│ ├─ lib/ # 쿼리 빌더, 유틸 (buildDictionaryQuery.ts, backendUrl.ts 등)
│ ├─ utils/ # 이미지 경로 헬퍼, 이름 파서 등
│ └─ scripts/ # 데이터 크롤링/파싱 스크립트 (번들 제외)
├─ public/ # static 자원
├─ next.config.ts
├─ tailwind.config.ts
├─ components.json # shadcn/ui 설정
└─ package.json
```

### 구조 원칙

- **route 진입 여부가 가장 중요한 기준**
  - 라우트 진입점 → `app`
    - order/page.tsx
    - order/[id]/page.tsx
  - 화면 내부의 큰 영역 단위 → `sections`
    - OrderFilterSection.tsx
    - OrderListSection.tsx
  - 재사용 가능한 UI 단위 → `components`
    - OrderListItem.tsx
    - OrderInfo.tsx
- **비즈니스 개념이 있으면 models**
- **UI/옵션/DTO는 types**

---

# 2. 네이밍 규칙 (Naming Rules)

### Case Convention

| 대상                               | 규칙                | 예시                              |
| ---------------------------------- | ------------------- | --------------------------------- |
| 변수 / 함수                        | camelCase           | `minOrderAmount`, `fetchUser`     |
| boolean변수                        | `is/has/can` prefix | `isLoading`, `hasPermission`      |
| predicate 함수 (boolean 반환)      | `is/has/can` prefix | `isOverdue()`, `hasToken()`       |
| 컴포넌트/클래스/타입/인터페이스    | PascalCase          | `UserCard`, `FetchClient`, `User` |
| enum                               | PascalCase          | `OrderType`                       |
| const object (enum-like 상수 객체) | UPPER_SNAKE         | `NATIVE_ERROR_NAME`               |
| primitive const                    | UPPER_SNAKE         | `MINIMUM_ORDER_AMOUNT`            |
| pathname                           | kebab-case          | `/user-profile`                   |
| css class                          | kebab-case          | `user-card`, `is-active`          |

---

## 2-1. 변수 (Variable)

- 기본: 의미가 즉시 전달되는 이름만 사용
- boolean은 “질문 형태”로 읽히게

```tsx
const minOrderAmount = 10_000;

const isExpired = true;
const hasNextPage = false;
const canSubmit = true;
const shouldRefetch = false;
```

### 컬렉션/매핑 네이밍

- 배열: 복수형 (`users`, `orders`)
- Map/Dict: `xxxByYyy` 패턴 권장

```tsx
const users = [];
const userById = new Map<string, User>();
const usersById: Record<string, User> = {};
```

---

## 2-2. 함수 (Function)

### 2-2-1. 일반 함수

- **동사 + 목적어** (무엇을 하는지)

```tsx
function fetchUser() {}
function updateOrderStatus() {}
function formatCurrency() {}
```

### 2-2-2. predicate 함수 (boolean 반환)

- `checkIs...` 금지(중복 느낌) → **`is/has/can`로 시작**

```tsx
function isOverdue() {}
function hasPermission() {}
function canAccessAdmin() {}
```

### 2-2-3. 이벤트 핸들러 규칙

- **컴포넌트 내부 구현 함수:** `handleXxx`
- **props로 받는 콜백:** `onXxx`

```tsx
function handleSubmit() {}
function handleClickSave() {}

<MyForm onSubmit={handleSubmit} />;
// props 이름은 onSubmit, onClose, onChange 등
```

---

## 2-3. Component / className

```tsx
<ComponentName />;

className = "is-w100 use-kebab-class";
```

---

## 2-4. enum

```tsx
enum OrderType {
  Standard = 1,
  Express = 2,
}
```

- key / value 모두 유니크
- 값 중복 발생 가능하면 enum ❌ → const object 사용
- enum 이름은 `PascalCase`로 작성
- enum member는 `PascalCase`로 작성

---

## 2-5. **const object (enum-like 상수 객체)**

```tsx
const ORDER_TYPE = {
  standard: 1,
  express: 2,
  B_TO_B: "btob",
  BULK: "btob", // 중복 허용
} as const;
```

- 관련 상수 값을 하나의 객체로 묶을 때 사용
- value 중복이 가능함
- 객체 이름은 `UPPER_SNAKE`로 작성
- 객체 key는 상수 식별자인 경우 `UPPER_SNAKE`로 작성
- API 값, 도메인 id, 코드값, 외부 시스템 key를 그대로 매핑하는 경우에는 원본 key 형식을 유지할 수 있음
- `as const`를 사용해 literal type을 유지

### 예외 규칙

1. **외부 정의 스키마**

```tsx
const ApiError = {
  UNAUTHORIZED: { message: "", code: "" },
};
```

1. **Component Group**

```tsx
const AppLayout = {
  Header: <Header />,
  Content: <Content />,
};
```

---

## 2-6. primitive const

```tsx
const APP_SERVICE_NAME = "서비스명";
const MINIMUM_ORDER_AMOUNT = 10_000;
```

---

## 2-7. pathname

- 기본: **kebab-case**
- 기존 레거시 camel 유지 가능
- SEO 및 가독성 고려

---

## 2-8. 파일명 및 Export 규칙

파일명은 아래 규칙을 따르기.

- **tsx 파일 (컴포넌트, sections)** → `PascalCase`
- **그 외 파일 (훅, 유틸, 서비스, store, types/models, constants 등 ts 파일)** → `camelCase`

내부 export는 파일명과 동일한 케이스 규칙을 따르되, 각 유형별 기존 표기 규칙(PascalCase 타입/인터페이스, UPPER_SNAKE 상수 등)은 그대로 유지.

| 유형                                              | 파일명 규칙                        | 내부 Export 규칙 | 실제 작성 예시                        |
| ------------------------------------------------- | ---------------------------------- | ---------------- | ------------------------------------- |
| Component / Sections                              | `PascalCase.tsx`                   | PascalCase       | 파일명: `components/ActionButton.tsx` |
| 내부: `export const ActionButton = () => { ... }` |
| 서비스/헬퍼/가드                                  | `camelCase.ts`                     | camelCase        |
| (또는 각각 export)                                | 파일명: `services/orderService.ts` |
| 내부: `export const orderService = { ... }`       |
| store                                             | `useCamelCase.ts`                  | camelCase        |
| (`useXxxStore`)                                   | 파일명: `stores/useUserStore.ts`   |
| 내부: `export const useUserStore = create(...)`   |
| types/models                                      | `camelCase.ts`                     | PascalCase       |
| (Type/Interface)                                  | 파일명: `models/userDomain.ts`     |
| 내부: `export interface UserDomain { ... }`       |
| constants                                         | `camelCase.ts`                     | UPPER_SNAKE      | 파일명: `constants/appConfig.ts`      |
| 내부: `export const API_TIMEOUT = 5000;`          |

---

## 2-9. 폴더명

폴더명 모두 kebab-case 로 생성.

---

# 3. 개념 정의 (Concept)

### Component

- UI 표현 책임
- React 의존

### Service

- 도메인 로직
- 비즈니스 규칙 포함

### Helper / Util

- 데이터 가공, 계산
- React 비의존

### Hook

- React 서비스 레이어
- query / mutation / guard

### Constant

- 값 중복 허용

### Enum

- key/value 유니크

### API

- backend entry point
- **스키마 변경까지만 책임**

### Mapper

- API ↔ Model 변환

### Schema

- 데이터 구조 정의

### Atom

- 최소 단위 상태

### Guard

- 접근 제어 / 조건 분기

---

# 4. Date & Time 관리

### 기본 원칙

- API ↔ Client 간 **ISO / Timestamp 명확히 구분**
- Client 내부 계산은 **KST 기준 통일**

---

# 5. TypeScript 규칙

- `any` 사용 가능 ❗️단, 사유 명시
- 미사용 변수 경고 유지
- 타입은 **models / types 구분 필수**

---

# 6. 상태 관리 규칙

### 서버 상태

- TanStack Query (React Query)

### 클라이언트 상태

- Zustand

### 원칙

- 전역 최소화
- UI 상태만 전역
- store 분리 (단일 책임)

```
stores/
 └─ useUserStore.ts
```

---

# 7. API & TanStack Query (React Query) 규칙

### API Client

- 단일 FetchClient
- 응답 타입 필수
- 에러는 ErrorMessageHelper 통합

### React Query

```tsx
useQuery({
  queryKey: ["user", userId],
  queryFn: () => getUser(userId),
  staleTime: 30_000,
});

useMutation({
  mutationFn: updateUserInfo,
  onSuccess: (data, variables, context) => {
    queryClient.invalidateQueries({ queryKey: ["user", userId] });
  },
  onError: (error) => {
    toast.error("실패");
    return error;
  },
});
```

- queryKey 배열
- staleTime / gcTime 명시
- select 적극 활용
- mutation 성공/실패 핸들러 필수

---

# 8. Git & PR

## Git Convention

### Branch

| 목적          | 브랜치            |
| ------------- | ----------------- |
| Production    | `main`            |
| Development   | `dev`             |
| Feature       | `feat-<name>`     |
| Documentation | `docs-<name>`     |
| Refactor      | `refactor-<name>` |

‣
