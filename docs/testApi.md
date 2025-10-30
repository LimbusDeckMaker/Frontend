# API 캐싱 시스템 구현

## 변경 목적

API 호출을 최소화하고 초기 로딩 속도를 개선하기 위해 빌드 시점에 API 데이터를 캐싱하고, 런타임에 캐시 우선 전략으로 데이터를 로드하는 시스템 구현

## 주요 변경사항

### 새로 추가된 파일

- `scripts/cache-api-data.ts` - 빌드 시 API 데이터를 캐싱하는 스크립트
- `src/hooks/useSmartQuery.ts` - 캐시 우선 로딩 및 백그라운드 갱신을 처리하는 커스텀 훅
- `src/utils/cacheUtils.ts` - 캐시 로드 및 비교 유틸리티
- `src/utils/filterUtils.ts` - 캐시된 데이터 필터링 함수
- `src/data/identity-bundle.ts` - 번들된 Identity 데이터
- `tests/` - Playwright E2E 테스트
- `.nvmrc` - Node 18 버전 고정

### 수정된 파일

- `package.json` - prebuild 스크립트 추가, 캐싱 및 테스트 관련 의존성 추가
- `src/api/*.ts` - 캐시 우선 전략으로 API 호출 로직 변경, 타입 명시
- `src/components/**/*.tsx` - useSmartQuery 훅으로 교체
- `src/interfaces/identityDetail.ts` - nullable 타입 추가 (afterImage, atkWeight)

### 타입 오류 수정

- any 타입 제거 및 명시적 타입 지정
- React Hook 의존성 배열 수정
- API 함수 반환 타입 명시

## 실행 방법

### 개발 서버

```bash
npm run dev
```

### 프로덕션 빌드

```bash
npm run build  # prebuild에서 자동으로 캐시 생성
npm start
```

### 캐시 수동 생성

```bash
npm run cache
```

### 테스트

```bash
npm run test        # 전체 테스트
npm run test:cache  # 캐시 시스템 테스트만
```

## 기대 효과

- 빌드 시점에 263개 API 엔드포인트 캐싱
- 초기 페이지 로딩 시 캐시 데이터로 즉시 렌더링
- 백그라운드에서 API 호출하여 데이터 갱신
- 백엔드 미동작 환경에서도 캐시 데이터로 동작
- ESLint 및 TypeScript 오류 0개
