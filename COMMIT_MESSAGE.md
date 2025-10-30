feat: API 캐싱 시스템 구현 및 불필요한 의존성 제거

### 개요
빌드 시점에 API 데이터를 캐싱하고 런타임에 캐시 우선 전략으로 로드하는 시스템을 구축하여 초기 로딩 속도를 개선하고, 백엔드 서버 장애 시에도 안정적으로 서비스를 제공할 수 있도록 개선했습니다.

### 작업 내용
- **빌드 시점 API 캐싱 시스템 구축**
  - 263개 API 엔드포인트 자동 캐싱 스크립트 작성
  - 캐시 우선 + 백그라운드 갱신(SWR) 전략 구현
  - 오프라인 환경 및 서버 장애 시 캐시 폴백 지원

- **캐시 우선 데이터 로딩 훅 개발**
  - `useSmartQuery` 커스텀 훅으로 캐시 우선 로딩 구현
  - React Query와 통합하여 백그라운드 데이터 갱신
  - 캐시 히트 시 즉시 렌더링, 미스 시 API 호출

- **API 레이어 리팩토링**
  - 모든 API 함수에 캐시 우선 전략 적용
  - `fetchWithCacheFallback` 유틸리티 함수로 통일
  - any 타입 제거 및 명시적 타입 정의

- **프로젝트 구조 정리**
  - `tests/` → `_tests/`로 변경 (Next.js 페이지 라우팅과 충돌 방지)
  - 사용하지 않는 의존성 제거 (axios, swr, jest, @testing-library/*)
  - Playwright 테스트 환경 구성 유지

- **타입 안정성 개선**
  - nullable 타입 추가 (afterImage, atkWeight 등)
  - React Hook 의존성 배열 수정
  - API 반환 타입 명시

### 메인 작업 파일
**새로 추가된 파일**
- `scripts/cache-api-data.ts` - 빌드 시 API 데이터 캐싱 스크립트
- `src/hooks/useSmartQuery.ts` - 캐시 우선 로딩 커스텀 훅
- `src/utils/cacheUtils.ts` - 캐시 로드 및 비교 유틸리티
- `src/utils/filterUtils.ts` - 캐시 데이터 필터링 함수
- `src/data/identity-bundle.ts` - 번들된 Identity 데이터
- `_tests/**/*.spec.ts` - Playwright E2E 테스트 스위트
- `.nvmrc` - Node 18 버전 고정

**수정된 파일**
- `package.json` - prebuild 스크립트 추가, 의존성 정리
- `playwright.config.ts` - testDir 경로 업데이트
- `src/api/*.ts` - 캐시 우선 전략 적용 (dictionaryApi, detailAPI, tier.api, mainApi)
- `src/components/**/*.tsx` - useSmartQuery 훅으로 교체
- `src/interfaces/identityDetail.ts` - nullable 타입 추가

**제거된 파일**
- `jest.config.ts` - Jest 테스트 프레임워크 제거

**디렉토리 구조 변경**
- `tests/` → `_tests/` (Next.js 라우팅 충돌 방지)

### 기타 전달사항
**성능 개선 효과**
- 초기 페이지 로딩 시 캐시 데이터로 즉시 렌더링 (0ms 지연)
- 빌드 시 263개 엔드포인트 사전 캐싱
- 백엔드 서버 다운 시에도 서비스 지속 가능
- 네트워크 요청 실패 시 자동 폴백

**의존성 정리**
- ❌ `axios` 제거 (미사용, native fetch 사용)
- ❌ `swr` 제거 (미사용, react-query 사용)
- ❌ `jest` 제거 (Playwright로 통합)
- ❌ `@testing-library/*` 제거 (Playwright로 통합)

**실행 방법**
```bash
# 개발 서버
npm run dev

# 프로덕션 빌드 (자동으로 캐시 생성)
npm run build
npm start

# 캐시 수동 생성
npm run cache

# 테스트
npm run test
```

**Breaking Changes**: 없음
**Migration Required**: 없음 (하위 호환성 유지)
