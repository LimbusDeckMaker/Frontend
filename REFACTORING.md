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

## ⏳ Phase 2 — Zustand store 분리 (미진행)

`src/zustand/store.ts` (117줄, 5 slice 모놀리식, **15개 파일이 import**) 분리:

```
src/zustand/useIdentityFilterStore.ts   # optionsState + setOptionsState
src/zustand/useEgoFilterStore.ts        # egoOptionsState + setEgoOptionsState
src/zustand/usePassiveFilterStore.ts    # passiveOptionsState + setPassiveOptionState
src/zustand/useSyncStore.ts             # synchronizationState + setSynchronizationState
```

- [ ] `identityState` slice(isLoading/isError/error) **삭제** — TanStack Query가 담당. `setIdentityState` 사용처(`syncButton.tsx` 등)를 해당 useQuery의 `isLoading`/`isError`로 대체
- [ ] store 내부에 중복 정의된 `IdentityOptions`/`EgoOptions`/`PasiveOptions` 인터페이스 제거 → `src/interfaces/*` import
- [ ] typo `PasiveOptions` → `PassiveOptions` 일괄 수정 (`interfaces/passive.ts`, store, `dictionaryPaginated.api.ts`)
- [ ] importer 15개 갱신 (`grep -rl "zustand/store" src`) — 전부 selector 접근이라 기계적 교체 가능
- [ ] 이행 중엔 `store.ts`를 re-export shim으로 유지, 참조 0 되면 삭제

---

## ⏳ Phase 3 — 구조/네이밍 정리 (미진행)

### 3-1. 폴더 kebab-case (Windows: `git mv` 2-step 필수)

```
git mv src/ui/Button src/ui/button-tmp && git mv src/ui/button-tmp src/ui/button
```

- [ ] `src/ui/Button|Card|Input|Switch|Tags|Toggle` → 소문자
- [ ] `src/components/detail/identity/IdentityBox` → `identity-box`, `identityTab` → `identity-tab`
- [ ] import 경로 전체 갱신 (rename당 `grep -r "ui/Button" src` 후 일괄)
- `app/aprilFool`은 컨벤션 2-7(레거시 pathname 허용)에 따라 **유지**

### 3-2. 파일명

- [ ] `sortOrderButton.tsx` → `SortOrderButton.tsx`, `syncButton.tsx` → `SyncButton.tsx` (import 갱신)
- [ ] api 파일명 통일 (`camelCase.ts`): `detailAPI.ts`→`detailApi.ts`, `tier.api.ts`→`tierApi.ts`, `search.api.ts`→`searchApi.ts`, `deckBuilding.api.ts`→`deckBuildingApi.ts`, `dictionaryPaginated.api.ts`→`dictionaryPaginatedApi.ts`
- [ ] `lib/board-cache.ts` → `boardCache.ts`
- [ ] `constants/nav copy.json` 삭제 (미사용, 파일명에 공백)

### 3-3. ui/ 도메인 누수 제거

- [ ] `ui/Card/SkillCard.tsx` — `sinColorMap`(죄악 색상 도메인 상수) → `constants/` 이동 or 컴포넌트 자체를 `components/`로
- [ ] `ui/Slider.tsx` — zustand store 직접 import 제거 → `value`/`onChange` props 주입 (호출부 먼저 확인)

### 3-4. Next.js 경계

- [ ] `"use client"` 제거: `Footer.tsx`(PrivacyPolicy 클라 필요 여부 먼저 확인), `MenuCard.tsx`
- [ ] `NewsCard.tsx` 서버 컴포넌트 전환 검토 (getNotice 서버 fetch → props)
- [ ] metadata 추가: `app/page.tsx`(홈 SEO — 최우선), `app/admin/page.tsx`, `app/aprilFool/page.tsx`
- [ ] `/admin` 라우트 보호 middleware 부재
- [ ] Thumbnail 3종(`IdentityThumnailList` 등) 수동 useEffect 페이지네이션 → `useInfiniteQuery` 전환
- [ ] `layout_components/`의 Provider(`AuthSessionProvider`, `QueryProvider`) → `providers/` 분리

### 3-5. 상수/타입/네이밍

- [ ] `constants/identityKeyword.ts` — 8개 export UPPER_SNAKE + `as const`
- [ ] `constants/adminIds.ts` — `adminIds`→`ADMIN_IDS`, `isAdmin` 함수는 `utils/`로
- [ ] 타입 중복 통합: `IdentityData`(identity.ts vs identityDetail.ts — 동명 이형!), `EgoSkill`(egoDetail.ts vs search.ts), `PassiveInfo`≒`Passive`
- [ ] `interfaces/apiError.ts` 인터페이스 vs `api/fetchClient.ts`의 `ApiError` 클래스 통합 (thumbnail 3종이 인터페이스 사용 중)
- [ ] `Passives`(복수형 타입명, identityDetail.ts:57) → 단수형
- [ ] handleXxx props → onXxx (~12곳): `FilterSelect`/`FilterSelectGroup`/`IdentityFilter`/`EgoFilter`/`PassiveFilter` 체인, `SelectIdentity`/`SinnerTypeSection`, `MainCarousel.handlePrev`
- [ ] boolean `is/has/can` prefix (~22곳): `DeckBuildingWrap`(copied/openModal/dragging), `ShowIdentity`(groupBySinner/showOnlyThreeStar) 등
- [ ] Map `xxxByYyy` 네이밍 (~10곳): `KeywordTierTable`(bleed/burn/...), `IdentitySkills`(byLevel/nextRank)

### 3-6. 설정 정리

- [ ] `next.config.ts`: 불필요 `env:` 블록 제거(NEXT_PUBLIC_*은 자동 노출), `unoptimized: true`와 함께면 무의미한 `qualities` 제거, 미사용 S3 remotePatterns 2개 제거
- [ ] **ESLint 수리**: Next.js 16에서 `next lint` 제거됨 + `eslint.config.mjs` 실행 시 circular structure 에러 (ESLint 9 flat config + FlatCompat 충돌). `npm run lint` 현재 동작 안 함 — 스크립트를 `eslint .`로 교체하고 flat config 재작성 필요

---

## 검증 절차

```bash
npx tsc --noEmit   # 타입체크
npm run build      # 프로덕션 빌드 (lint는 수리 전까지 불가)
```

폴더/파일 rename 후에는 dev 서버 캐시(`.next/`) 삭제 후 재확인 권장.
