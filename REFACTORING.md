# 컨벤션 리팩토링 진행 상황

`frontend-convention.md` 기준 전체 감사 후 단계별 리팩토링.
검증 기준: `npx tsc --noEmit` + `npm run build` 통과 (Phase 1 완료 시점 통과 확인).

---

## ✅ Phase 1 — API 레이어 단일화 (완료)

### 신규 파일

| 파일 | 내용 |
| --- | --- |
| `src/api/fetchClient.ts` | 단일 FetchClient (`fetchClient` 백엔드용 / `fetchInternal` 내부 Route Handler용), 제네릭 응답 타입, `ApiError` 클래스로 에러 통합, Next `revalidate`/`tags`/`cache` passthrough |
| `src/api/postsApi.ts` | 리뷰 관련 내부 API 래퍼 (`getPosts`/`createPost`/`toggleLikePost`/`reportPost`/`deletePost`) |
| `src/constants/cacheTime.ts` | `CACHE_TIME` SSOT (6개 파일 복붙 제거) + `QUERY_STALE_TIME`/`QUERY_GC_TIME` |
| `src/constants/siteConfig.ts` | `SITE_URL`/`SITE_NAME` (하드코딩 canonical URL 2곳 제거) |
| `src/interfaces/main.ts` | `Notice`, `YoutubeVideo` (컴포넌트 로컬 타입 3벌 통합) |
| `src/interfaces/tier.ts` | `RerollTierItem`, `KeywordTierItem` |

### 변경 사항

- **api 파일 8개 전부 fetchClient 마이그레이션 + 반환 타입 명시** (기존 14개 함수 untyped)
- **Dead code 삭제**: `getIdentity`/`getEgo`/`getPassive`(dictionaryApi), `getAllIdentityPaginated`, `getNews` — 소비처 0 확인 후 제거
- `dictionaryPaginated.api.ts` → `buildDictionaryQuery` 재사용, `PaginatedResult<T>` 타입 도입
- Route Handler 3개 (`app/api/dictionary/paginated/new/*`) fetchClient + `CACHE_TIME.FILTER` 통일
- `deckBuilding.api.ts` → `getDeck` 실제 응답 shape(`DeckResponse`/`DeckInfo`) 타입화
- `constants/queryKeys.ts` → `Main_Keys`(미사용) → `MAIN_KEYS`/`TIER_KEYS`/`POST_KEYS`로 재구성, 죽은 주석 블록 제거
- **리뷰 3종 TanStack Query 전환**: `UserReviewSection`(useEffect raw fetch → `useQuery` + `setQueryData`), `ReviewInput`/`UserReviewCard`(raw fetch → `useMutation` + onSuccess/onError, 401 → ApiError.status 처리)
- `useQuery` 호출부 `staleTime`/`gcTime` 명시: NewsCard, Notice, YoutubePlay, TierTable, KeywordTierTable
- `ego/[id]/page.tsx`: 백엔드 DTO에 없는 dead field 접근 수정 (`egorank`→`grade`, `afterProfileImage`→`zoomImage ?? image`) — 백엔드 `EgoDetailInfoDto` 대조 완료
- `interfaces/egoDetail.ts`: `nameEn`/`characterEn` 추가 (백엔드 DTO와 동기화)

---

## ✅ Phase 2 — Zustand store 분리 (완료)

`src/zustand/store.ts` (117줄, 5 slice 모놀리식, 15개 파일 import) → 도메인별 4개 store 분리:

```
src/zustand/useIdentityFilterStore.ts   # options + setOptions + resetOptions
src/zustand/useEgoFilterStore.ts        # options + setOptions + resetOptions
src/zustand/usePassiveFilterStore.ts    # options + setOptions + resetOptions
src/zustand/useSyncStore.ts             # synchronization + setSynchronization
```

- [x] `identityState` slice(isLoading/isError/error) 삭제 — 서버 상태는 TanStack Query 담당, `setIdentityState` 사용처 0 확인
- [x] store 내부 중복 인터페이스 제거 → `src/interfaces/*`의 `IdentityOptions`/`EgoOptions`/`PassiveOptions` import (타입 SSOT)
- [x] typo `PasiveOptions` → `PassiveOptions` 일괄 수정 (`interfaces/passive.ts`, store, `dictionaryPaginated.api.ts`)
- [x] importer 16개 전부 신규 store로 교체 (`zustand/store` 참조 0)
- [x] `store.ts` → deprecated re-export shim으로 축소. **파일 삭제만 남음** (도구 권한 제한으로 미삭제 — `git rm src/zustand/store.ts` 수동 실행)
- 검증: `npx tsc --noEmit` ✅ / `npm run build` ✅ (Next.js 16.2.4, 21 페이지)

부수 작업: `CLAUDE.md`/`AGENTS.md`에 `frontend-convention.md` SSOT 참조 명시 + stale `store.ts` 언급 갱신

---

## ✅ Phase 3 — 구조/네이밍 정리 (완료 — 일부 보류 항목 아래 명시)

### 3-1. 폴더 kebab-case ✅

- [x] `src/ui/button|card|input|switch|tags|toggle` (git mv 2-step)
- [x] `detail/identity/identity-box`, `identity-tab`
- [x] import 경로 전체 갱신
- `app/aprilFool`은 컨벤션 2-7(레거시 pathname 허용)에 따라 유지

### 3-2. 파일명 ✅

- [x] `SortOrderButton.tsx`, `SyncButton.tsx` (import 갱신)
- [x] api 5개: `detailApi.ts` / `tierApi.ts` / `searchApi.ts` / `deckBuildingApi.ts` / `dictionaryPaginatedApi.ts`
- [x] `lib/boardCache.ts`
- [x] `constants/nav copy.json` 삭제
- [x] (추가) `.storybook/preview.ts` → `preview.tsx` (JSX 포함 파일 확장자 오류 — ESLint parse error 원인)

### 3-3. ui/ 도메인 누수 제거 ✅

- [x] `sinColorMap`/`sinHexMap` → `constants/sinColor.ts` (`SIN_COLOR_MAP`/`SIN_HEX_MAP`/`SinType`)
- [x] `ui/Slider.tsx` 순수 UI화 (`min`/`max`/`value`/`onChange` props) — store 구독은 `FilterSliderGroup`으로 이동

### 3-4. Next.js 경계 (핵심 완료, 3건 보류)

- [x] `"use client"` 제거: `Footer.tsx`(material-tailwind Typography → 시맨틱 `<p>` 교체), `MenuCard.tsx`
- [x] metadata: `app/admin`(noindex + title), `app/aprilFool`(title + canonical). 홈은 루트 layout metadata가 이미 canonical `/` 포함 전체 커버 — 중복 추가 안 함
- [x] `AuthSessionProvider`/`QueryProvider` → `src/providers/` 분리
- [x] (추가) layout.tsx 하드코딩 URL → `SITE_URL`/`SITE_NAME` 상수 사용
- [ ] **보류** `NewsCard.tsx` 서버 전환 — Phase 1에서 useQuery 전환됨, 서버 fetch 전환은 설계 판단 필요
- [ ] **보류** `/admin` middleware — 인증 정책 결정 필요 (기능 추가 성격)
- [ ] **보류** Thumbnail 3종 `useInfiniteQuery` 전환 — 대규모 동작 변경, 별도 작업 권장

### 3-5. 상수/타입/네이밍 ✅

- [x] `identityKeyword.ts` → `RED`~`ETC` UPPER_SNAKE + `as const` (소비처 `IdentityCard`/`ShowIdentity` `readonly number[]` 대응)
- [x] `ADMIN_IDS` + `isAdmin` → `utils/isAdmin.ts`
- [x] 타입 통합: 상세 `IdentityData` → `IdentityDetail`(EgoDetail과 네이밍 정합), `EgoSkill`/`Passive` egoDetail.ts 단일화(search.ts + EgoSkills/EgoSkillCard/EgoPassive 로컬 중복 4벌 제거), `PassiveInfo` 삭제
- [x] `interfaces/apiError.ts` 삭제 → `fetchClient.ApiError` 클래스로 통합 (thumbnail 3종 catch에서 `instanceof` 처리)
- [x] `Passives` → `IdentityPassiveInfo` (단수 의미)
- [x] handleXxx props → onXxx: `onSelectChange`(FilterSelect 체인), `onSelect`/`onSinnerAll`(deck), `MainCarousel.Arrow`는 미호출 콜백이라 `isLeft` boolean으로 교체
- [x] boolean prefix: `isCopied`/`isModalOpen`/`isDragging`(DeckBuildingWrap), `isGroupedBySinner`/`isThreeStarOnly`(ShowIdentity)
- [x] Map `xxxByYyy`: `skillsByLevel`/`nextRankBySeq`(IdentitySkills), `bleedById`~`chargeById`(KeywordTierTable)

### 3-6. 설정 정리 ✅

- [x] `next.config.ts`: `env:` 블록·`qualities`·S3 remotePatterns 2개 제거
- [x] **ESLint 수리**: `lint` 스크립트 → `eslint .`, flat config 재작성 (eslint-config-next 16 네이티브 flat preset — FlatCompat 제거). `npm run lint` 동작 확인
- [ ] **후속**: lint가 드러낸 기존 코드 이슈 42건 (33 errors) — `react-hooks/rules-of-hooks` 조건부 훅(EgoSkillCard/IdentitySkillCard 등 실제 버그), `set-state-in-effect`, `no-img-element` 등. 동작 변경 수반 → 별도 fix 작업 필요

---

## 검증 절차

```bash
npx tsc --noEmit   # 타입체크
npm run build      # 프로덕션 빌드 (lint는 수리 전까지 불가)
```

폴더/파일 rename 후에는 dev 서버 캐시(`.next/`) 삭제 후 재확인 권장.
