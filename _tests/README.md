# 테스트 구조

## 폴더 구조

```
tests/
├── unit/                    # 단위 테스트 (개별 함수/모듈 검증)
│   ├── api/                 # API 함수 단위 테스트
│   │   ├── main-api.spec.ts
│   │   ├── tier-api.spec.ts
│   │   └── dictionary-api.spec.ts
│   ├── cache/               # 캐시 파일 검증
│   │   └── cache-file.spec.ts
│   └── utils/               # 유틸리티 함수 테스트
│       └── cache-utils.spec.ts
│
├── integration/             # 통합 테스트 (전체 플로우 검증)
│   ├── cache-system.spec.ts       # 캐시 시스템 전체 플로우
│   ├── api-endpoints.spec.ts      # 모든 API 엔드포인트 통합 검증
│   └── data-consistency.spec.ts   # 캐시-API 데이터 일관성 검증
│
└── helpers/                 # 테스트 헬퍼 유틸리티
    ├── setup.ts
    ├── api-helpers.ts
    └── cache-helpers.ts
```

## 테스트 종류

### Unit Tests (단위 테스트)
개별 함수나 모듈의 기능을 독립적으로 검증

**실행:**
```bash
npm run test:unit
```

**포함 내용:**
- API 함수 개별 검증 (fetchNews, fetchNotice, getIdentityDetail 등)
- 캐시 파일 구조 검증
- 유틸리티 함수 검증 (loadCacheFile, compareCacheData 등)

### Integration Tests (통합 테스트)
여러 모듈이 함께 동작하는 전체 플로우 검증

**실행:**
```bash
npm run test:integration
```

**포함 내용:**
- 캐시 시스템 전체 플로우 (생성 → 로드 → 비교 → 갱신)
- 모든 API 엔드포인트 동시 검증
- 캐시와 API 데이터 일관성 검증

## 테스트 실행

### 전체 테스트
```bash
npm run test
```

### 단위 테스트만
```bash
npm run test:unit
```

### 통합 테스트만
```bash
npm run test:integration
```

### 특정 파일만
```bash
npm run test tests/unit/api/main-api.spec.ts
```

### UI 모드로 실행
```bash
npm run test:ui
```

## 테스트 작성 가이드

### Unit Test 작성
```typescript
// tests/unit/api/example.spec.ts
import { test, expect } from '../../helpers/setup';

test.describe('Unit: Example Function', () => {
  test('함수가 예상대로 동작한다', async () => {
    const result = await exampleFunction();
    expect(result).toBe(expected);
  });
});
```

### Integration Test 작성
```typescript
// tests/integration/example.spec.ts
import { test, expect } from '../helpers/setup';

test.describe('Integration: Example Flow', () => {
  test('전체 플로우가 정상 동작한다', async () => {
    // 1. 초기화
    // 2. 실행
    // 3. 검증
  });
});
```

## 테스트 원칙

1. **Unit Tests**: 빠르고, 독립적이며, 단일 책임
2. **Integration Tests**: 실제 시나리오를 반영하며, 전체 플로우 검증
3. **명확한 테스트명**: 무엇을 테스트하는지 이름만 봐도 알 수 있도록
4. **의미있는 검증**: 단순히 에러가 없는지가 아닌 올바른 동작인지 검증
