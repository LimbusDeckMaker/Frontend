---
description: 인격 ID의 데이터 txt(docs/dataRefine/<ID> 데이터)를 identityData.json / identityKeyword.ts / affiliation.json에 반영
argument-hint: [인격 ID(예: 10316)]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Identity Data Workflow

`docs/dataRefine/identity-data-workflow.md`의 SSOT 지침을 그대로 실행한다.

## 실행 순서

> **요약**: 문서 로드 → ID로 `docs/dataRefine/<ID> 데이터` 로드·Enhancement 매핑 확인 → 전용 키워드 `/data:keyword` 먼저 실행 → `identityData.json` 끝에 추가 → `identityKeyword.ts` 번호 부여 → `affiliation.json` → `extract_id.py` 이미지 추출·로컬 복사 → (완료 후) `nicknames.json` 빈 배열 추가 → 리포트.
> - 3단계(키워드 등재)가 끝나야 4단계 `keyword` 배열 필터에 신규 키워드가 잡힘 → 3 → 4 순서 고정. 전용 키워드 외 미등재 키워드도 `/data:keyword` 먼저 수행 후 4단계부터 재개.
> - 8단계(`nicknames.json`)는 5단계에서 부여한 번호를 `id`로 쓰고, 1~7단계가 모두 끝난 뒤 수행.

1. **워크플로 문서 로드**
   - `docs/dataRefine/identity-data-workflow.md` 를 Read.
   - 공유 규칙: 평문 변환(§1-1), 키워드 등재 규칙은 `docs/dataRefine/keyword.workflow.md` 참조.

2. **입력 확인 (ID 기반)**
   - `$ARGUMENTS`의 5자리 인격 ID(`1` + 수감자 2자리 + 순번 2자리)로 `docs/dataRefine/<ID> 데이터` Read. 예: `10316` → `docs/dataRefine/10316 데이터`. ID 없거나 파일 없으면 `AskUserQuestion`.
   - 파일 헤더 `(ID <ID>)`가 입력 ID와 다르면 중단하고 확인 요청.
   - txt에 없는 값(`prop`/`power`/`coinpower`/`level`/`weight`/`poss`/`posstype` 등, 워크플로 §0 표)만 `docs/dataRefine/identityHtmldata`에서 가져온다. HTML의 `인격=`/`수감자=`가 txt와 다르면 쓰지 말고 `AskUserQuestion`으로 HTML 또는 수치 요청.
   - Enhancement 매핑(강화스킬 ↔ EnhancementSkill1/2/3)이 명시됐는지 확인. 없으면 `AskUserQuestion`로 물어본다.

3. **전용 키워드 등재 — `/data:keyword` 먼저 실행**
   - 입력 데이터(`<ID> 데이터`, 보충용 `identityHtmldata` 포함)에서 `'''전용 키워드'''` 표 확인. 없으면 skip.
   - 행 형식: `|| [[파일:림버스컴퍼니_<이름>.png|width=25px]][br]'''<이름>''' || <설명> ||` → `name` = `'''<이름>'''`, `content` = 설명 셀.
   - 추출한 `{ name, content }` 전부를 `.claude/commands/data/keyword.md` 워크플로로 처리(평문 변환 `[br]`→`\n`, `name` 중복 검사, 미등재만 append, 신규분 이미지 추출).
   - 등재 끝난 뒤 4단계 진행.

4. **§1 identityData.json 갱신 (append)**
   - 대상: `src/constants/identityData.json`.
   - **기존 항목 유지**, 배열 끝에 신규 객체 추가. 같은 `name`+`character` 항목이 이미 있으면 교체 여부 `AskUserQuestion`.
   - 최상위 필드: `birth`, `name`, `name_en`, `character`, `sync=3`, `rank`, `resistance[참격,관통,타격]`, `get`, `get_type`, `position`(**문자열 배열**, 단일 소속도 `["섕크 협회"]`), `season`, `sync3`, `sync4`, `keyword`.
   - `name_en`: txt `- 인격명(EN): <값>` 그대로(가공 금지). 위치는 `name` 바로 아래.
   - `get_type`: `get` 문자열로 판정, `get` 바로 아래. 우선순위 순서로 첫 매칭 적용 — `발푸르기스` 포함 → `WALPURGIS` / `이벤트` 포함 → `EVENT` (예: `이벤트 추출 (시즌 8)`은 `시즌`이 있어도 EVENT) / `시즌` 포함 → `SEASON` / 그 외 상시·통상 → `PERMANENT`. 판정 불가면 `AskUserQuestion`.
   - `sync3 == sync4` 복제, `coinpower` 숫자.
   - 스킬/패시브 객체 스키마는 §1-3 ~ §1-5.
   - `keyword` 배열: `yellow`/`Red` span 수집 → `src/constants/keyword.json`에 `name` 등재된 항목만 유지. 미등재 → `/data:keyword` 커맨드 워크플로 먼저.
   - **특수 충전**: 수집한 키워드의 `keyword.json` `content`가 자신을 `특수 충전`으로 정의하면(예: `보존`) 바로 뒤에 `충전` 추가(중복 제외, `충전 횟수`는 추가하지 않음). 언급만 하는 키워드는 제외. 판정 기준은 워크플로 §1-6.
   - 삽입 후 JSON 파싱 검증: `node -e "JSON.parse(require('fs').readFileSync('src/constants/identityData.json','utf8'))"`.

5. **§2 identityKeyword.ts 추가**
   - 대상: `src/constants/identityKeyword.ts`.
   - 7대 키워드 배열(화상=red, 출혈=orange, 나머지는 주석으로 식별): **전체 최댓값+1**을 번호로 부여.
   - 사용 키워드에 해당하는 `export const` 배열의 **맨 앞**에 번호 추가.

6. **§3 affiliation.json 추가**
   - 대상: `src/constants/affiliation.json`.
   - `position` 배열의 **원소마다** 검사: 없으면 `{ "value", "label" }` 추가, 있으면 skip.
   - 직업 분류(해결사 등)는 제외.

7. **§4 이미지 추출 + 로컬 복사**
   - `cd docs/dataRefine && python extract_id.py <ID>` (캐시 스캔 약 2~3분, 백그라운드 실행).
   - 결과: `C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트\output_<ID>\`.
     - 숫자 파일명(`^\d+(_\d+)?$`, 예: `1031601.png`, `1031605_4.png`) = 스킬/패시브 아이콘 → **png 그대로** 저장.
     - 그 외(`_normal`/`_gacksung` 등 초상화) = **webp** 저장 → CDN(R2) 업로드용, 로컬 복사 대상 아님.
   - 숫자 파일명 png만 `public/assets/drive/sinners/<캐릭터 EN>/<인격 EN>/`로 복사. 폴더명 규칙은 워크플로 §4-1(`sinners.json` `engName`, `normalizeDriveFolderNameForLocal()`).
   - 저장 이미지 0장이면 캐시 미로드 → 인게임에서 해당 인격 화면을 열어 캐시를 채운 뒤 재실행 안내.

8. **§2-1 nicknames.json 빈 배열 추가 (완료 후)**
   - 1~7단계 완료 후 수행. 대상: `src/constants/nicknames.json`.
   - 5단계에서 부여한 번호를 문자열 `id`로 하여 배열 끝에 `{ "id": "<번호>", "nicknames": [] }` append. 이미 있으면 skip.
   - JSON 파싱 검증: `node -e "JSON.parse(require('fs').readFileSync('src/constants/nicknames.json','utf8'))"`.

9. **완료 리포트**
   - 변경 파일 목록 + 추가된 인격 번호/이름/포지션 + 3단계에서 등재/스킵된 전용 키워드 + 7단계 추출 이미지 수(png/webp)·복사 경로 + 8단계 nicknames `id`.

## 주의

- 이스케이프 콤마 `\,` → `,`.
- 대괄호 태그(`[사용시]`, `[적중시]` 등)는 그대로 유지.
- 취소선 `<s>` 내용은 유지(예: `[큰 누님]`).
- 새 키워드가 필요하면 먼저 `/data:keyword` 커맨드 수행 후 이 흐름 재개.

인자: $ARGUMENTS
