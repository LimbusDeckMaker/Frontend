---
description: 나무위키 인격 HTML을 identityData.json / identityKeyword.ts / affiliation.json에 반영
argument-hint: [HTML 경로 또는 인격 이름 힌트]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Identity Data Workflow

`docs/dataRefine/identity-data-workflow.md`의 SSOT 지침을 그대로 실행한다.

## 실행 순서

1. **워크플로 문서 로드**
   - `docs/dataRefine/identity-data-workflow.md` 를 Read.
   - 공유 규칙: 평문 변환(§1-1), 키워드 등재 규칙은 `docs/dataRefine/keyword.workflow.md` 참조.

2. **입력 확인**
   - HTML 소스 파일: `docs/dataRefine/identityHtmldata/` 아래 파일 또는 사용자가 준 인자(`$ARGUMENTS`).
   - Enhancement 매핑(강화스킬 ↔ EnhancementSkill1/2/3)이 명시됐는지 확인. 없으면 `AskUserQuestion`로 물어본다.

3. **§1 identityData.json 갱신 (교체 규칙)**
   - 대상: `src/constants/identityData.json`.
   - **기존 배열 전체 삭제 후, 신규 인격 1개만 배열에 포함**한다. append 아님. 최종 배열은 `[신규객체]` 형태.
   - 최상위 필드: `birth`, `name`, `character`, `sync=3`, `rank`, `resistance[참격,관통,타격]`, `get`, `position`(**문자열 배열**, 단일 소속도 `["섕크 협회"]`), `season`, `sync3`, `sync4`, `keyword`.
   - `sync3 == sync4` 복제, `coinpower` 숫자.
   - 스킬/패시브 객체 스키마는 §1-3 ~ §1-5.
   - `keyword` 배열: `yellow`/`Red` span 수집 → `src/constants/keyword.json`에 `name` 등재된 항목만 유지. 미등재 → `/keyword` 커맨드 워크플로 먼저.
   - 삽입 후 JSON 파싱 검증: `node -e "JSON.parse(require('fs').readFileSync('src/constants/identityData.json','utf8'))"`.

4. **§2 identityKeyword.ts 추가**
   - 대상: `src/constants/identityKeyword.ts`.
   - 7대 키워드 배열(화상=red, 출혈=orange, 나머지는 주석으로 식별): **전체 최댓값+1**을 번호로 부여.
   - 사용 키워드에 해당하는 `export const` 배열의 **맨 앞**에 번호 추가.

5. **§2-1 nicknames.json 추가**
   - 대상: `src/constants/nicknames.json`.
   - 4단계에서 부여한 번호를 문자열 `id`로 하여 배열 끝에 `{ "id": "<번호>", "nicknames": [] }` append. 이미 있으면 skip.

6. **§3 affiliation.json 추가**
   - 대상: `src/constants/affiliation.json`.
   - `position` 배열의 **원소마다** 검사: 없으면 `{ "value", "label" }` 추가, 있으면 skip.
   - 직업 분류(해결사 등)는 제외.

7. **완료 리포트**
   - 변경 파일 목록 + 추가된 인격 번호/이름/포지션.

## 주의

- 이스케이프 콤마 `\,` → `,`.
- 대괄호 태그(`[사용시]`, `[적중시]` 등)는 그대로 유지.
- 취소선 `<s>` 내용은 유지(예: `[큰 누님]`).
- 새 키워드가 필요하면 먼저 `/keyword` 커맨드 수행 후 이 흐름 재개.

인자: $ARGUMENTS
