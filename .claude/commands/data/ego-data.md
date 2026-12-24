---
description: E.G.O ID로 게임 데이터 추출 + 나무위키 HTML 대조 → egoData.json / keyword.json / 에셋 반영
argument-hint: [E.G.O ID(예: 20610) 또는 E.G.O 이름 힌트]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# E.G.O Data Workflow

`docs/dataRefine/ego-data-workflow.md`의 SSOT 지침을 그대로 실행한다.

## 실행 순서

1. **워크플로 문서 로드**
   - `docs/dataRefine/ego-data-workflow.md` Read.
   - 평문 변환·키워드 규칙은 identity 워크플로(`docs/dataRefine/identity-data-workflow.md` §1-1)와 공유.

2. **ID 확정 (§0-0)**
   - `$ARGUMENTS`에 5자리 ID(`2` + 캐릭터ID 2자리 + 순번 2자리)가 있으면 사용.
   - 이름만 있으면 게임 설치폴더 `Localize\kr\KR_Egos.json`에서 `name`으로 `id` 검색. 동명 E.G.O가 여럿이면 `desc`의 수감자명으로 구분, 그래도 모호하면 `AskUserQuestion`.
   - 둘 다 없으면 `docs/dataRefine/egoHtmlData`의 `EGO=` / `수감자=`로 검색.

3. **게임 데이터 추출**
   - `cd docs/dataRefine && python extract_ego.py <ID>` (캐시 스캔 약 2~3분).
   - 결과: `C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트\output_<ID>\<ID>_전체데이터.txt` + 이미지(webp) Read.

4. **나무위키 HTML 대조**
   - `docs/dataRefine/egoHtmlData` Read. `EGO=`가 추출한 E.G.O와 다르면 중단하고 확인 요청.
   - HTML에서만 가져오는 값: `birth`(출시시기), `get`(획득방법, 게임 데이터 없을 때), `character`(수감자), `attack`(공격레벨 — **A / B = 각성 / 침식**, txt `attack(추정)`과 대조).
   - 텍스트·이름이 HTML과 다르면 **게임 데이터 우선**, 차이는 리포트에 기록.

5. **전용 키워드 등재 — `/data:keyword` 먼저 실행 (§2-0)**
   - `egoHtmlData` 끝의 `'''전용 키워드'''` 표 확인. 없으면 skip.
   - 행 형식: `|| [[파일:림버스컴퍼니_<이름>.png|width=25px]][br]'''<이름>''' || <설명> ||` → `name` = `'''<이름>'''`, `content` = 설명 셀.
   - 추출한 `{ name, content }` 전부를 `.claude/commands/data/keyword.md` 워크플로로 처리(평문 변환 `[br]`→`\n`, `name` 중복 검사, 미등재만 append, 신규분 아이콘 추출).
   - 6단계 `keyword` 배열 필터가 `keyword.json` 기준이므로 5 → 6 순서 고정.

6. **§1 egoData.json 갱신 (append)**
   - 대상: `src/constants/egoData.json`. **기존 항목 유지**, 배열 끝에 신규 객체 추가. 같은 `name`+`character` 항목이 이미 있으면 교체 여부 `AskUserQuestion`.
   - 최상위: `birth`, `name`(한글만), `name_en`, `character`, `egorank`, `resistance[7]`, `get`, `get_type`, `season`(숫자 문자열), `sync3`, `sync4`, `keyword`.
   - `name_en`: txt `- E.G.O명(EN): <값>` 그대로(`[汚血泣淚]` 같은 한자 부기도 유지, 가공 금지). 위치는 `name` 바로 아래.
   - `get_type`: `get` 문자열로 판정, `get` 바로 아래. 우선순위 순서로 첫 매칭 적용 — `발푸르기스` 포함 → `WALPURGIS` / `이벤트` 포함 → `EVENT` (예: `이벤트 추출 (시즌 8)`은 `시즌`이 있어도 EVENT) / `시즌` 포함 → `SEASON` / 그 외 상시·통상 → `PERMANENT`. 판정 불가면 `AskUserQuestion`.
   - sync 블록: `cost[7]`, `skill1`(각성), `skill2`(침식), `pass1`(단일 객체).
   - **txt Lv3 → sync3, Lv4 → sync4** (텍스트·수치 모두, §0-1). 나무위키 틀은 Lv4 한 벌뿐이므로 sync3에 복제하지 않는다.
   - `prop`/`type`/`power`/`coinpower`/`coin`/`weight`/`mental`은 txt 수치 줄 사용(§1-4 표). 숫자형.
   - 파괴 불가 코인: txt `[코인K] 파괴 불가 코인` 줄 → `hK` 첫 줄.
   - `keyword` 배열: HTML 색상 span(yellow/Red/brown 등, case insensitive) + 명시적 시스템 키워드 → `keyword.json` 등재된 것만. 표 밖 미등재 키워드는 7단계(`/data:keyword`) 먼저 수행 후 이 단계 재개.
   - **특수 충전**: 수집한 키워드의 `keyword.json` `content`가 자신을 `특수 충전`으로 정의하면(예: `보존`) 바로 뒤에 `충전` 추가(중복 제외, `충전 횟수`는 추가하지 않음). 언급만 하는 키워드는 제외. 판정 기준은 identity 워크플로 §1-6.
   - JSON 파싱 검증: `node -e "JSON.parse(require('fs').readFileSync('src/constants/egoData.json','utf8'))"`.

7. **§2 keyword.json 추가 (전용 키워드 표 밖 미등재분, 필요 시)**
   - `/data:keyword` 워크플로 위임 또는 인라인. `name` 중복 검사 후 미등재만 append. 정의 텍스트 없으면 추측 금지, 요청.

8. **§3 에셋 (선택)**
   - 추출 이미지는 CDN 업로드용 webp(`egoCdnImage.ts`). 로컬 `public/assets/drive/sinners/<Sinner>/ego/` 폴더는 요청 시에만.

9. **완료 리포트**
   - 변경 파일, ID/등급, HTML↔게임 데이터 차이, `attack` 대조 결과, 저장된 이미지 개수, 5단계에서 등재/스킵된 전용 키워드 + 아이콘 추출 결과.

## 주의

- 부제/한자(`[着影揮刀]`) 제거, 한글만.
- 대괄호 태그 유지(`[적중시]`, `[피아식별불가]`, `[코인 시작 시]` 등).
- `\,` → `,`. 패시브 빈 줄 → `\n\n`.
- `cost`/`resistance`는 항상 길이 7, 순서 [분노, 색욕, 나태, 탐식, 우울, 오만, 질투].
- `birth`에 캐시 `updatedDate` 사용 금지(패치 날짜).

인자: $ARGUMENTS
