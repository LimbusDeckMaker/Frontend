---
description: 키워드 정의 텍스트를 src/constants/keyword.json에 추가
argument-hint: [키워드 정의 텍스트 또는 소스 경로]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Keyword Dictionary Workflow

`docs/dataRefine/keyword.workflow.md`의 SSOT 지침을 그대로 실행한다.

## 실행 순서

1. **워크플로 문서 로드**
   - `docs/dataRefine/keyword.workflow.md` Read.

2. **입력 파싱**
   - 사용자가 준 정의 텍스트 또는 `$ARGUMENTS` 파일에서 `{ name, content }` 쌍을 추출.
   - `name` = 키워드명, `content` = 설명 평문.

3. **평문 변환 (§3)**
   - `<br>` → `\n`, `<br><br>` → `\n\n`.
   - `<span style="...">X</span>` → `X`.
   - `<s>텍스트</s>` → `텍스트`. `<i>` 내용 유지.
   - `\,` → `,`.
   - 대괄호 태그(`[사용시]`, `[적중시]`, `[크리티컬 적중 시]` 등) 그대로.
   - 불릿 `-`, 하위 `·` 또는 `⋅` 유지. 줄바꿈 `\n`.
   - **`keywordData`(또는 나무위키 원문)의 `_..._` 이탤릭/플레이버 마커는 그대로 보존**한다. 여는 `_`와 닫는 `_` 사이 텍스트(대사·서술)를 `_텍스트_` 형태로 `content`에 포함. 예: `_누군가와 만나 시간을 얼마나 보냈는지에 따라 인연이 얽힌다._` (참고: `얽힘` 키워드). 여러 줄 플레이버는 `_` 마커를 첫/마지막 줄에만 붙이고 내부 줄바꿈은 `\n`으로 유지.

4. **중복 검사 + 추가**
   - `src/constants/keyword.json` Read.
   - `name` 기준 이미 있는 항목 제외.
   - 미등재만 배열 **끝**에 append. 들여쓰기 2-space.
   - JSON 파싱 검증: `node -e "JSON.parse(require('fs').readFileSync('src/constants/keyword.json','utf8'))"`.

5. **완료 리포트**
   - 추가된 키워드 수, 스킵된(중복) 항목 목록.

## 인격/E.G.O 키워드 배열과의 관계

- 인격/E.G.O `keyword` 배열은 이 파일에 등재된 `name`만 허용.
- 인격/E.G.O 작업 중 미등재 키워드 필요하면 **이 커맨드 먼저 수행** 후 상위 커맨드 재개.

인자: $ARGUMENTS
