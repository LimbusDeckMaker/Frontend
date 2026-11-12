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
   - 나무위키 `'''전용 키워드'''` 표(인격/E.G.O HTML): 행 `|| [[파일:...]][br]'''<이름>''' || <설명> ||` 마다 `name` = `'''<이름>'''`, `content` = 설명 셀.

3. **평문 변환 (§3)**
   - `<br>`·`[br]` → `\n`, `<br><br>`·`[br][br]` → `\n\n`.
   - `[[파일:...]]` 제거, `'''X'''` → `X`.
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

6. **이미지 추출 (신규 추가분만)**
   - `docs/dataRefine/extract_keyword_batch.py` 사용. 4단계에서 실제로 append된 키워드명만 인자로 전달:
     ```
     python docs/dataRefine/extract_keyword_batch.py "키워드1" "키워드2" ...
     ```
   - 동작: `KR_BattleKeywords.json`(한글명→id) → Unity 캐시(`staticdata/static-data/buff|panic-buff`)에서 id→iconId → 캐시 내 `<iconId>.png` 탐색 → `public/assets/keyword/<키워드명>.webp`로 직접 저장(PIL WEBP 인코딩).
   - 이미 `public/assets/keyword/<키워드명>.webp`가 존재하면 스킵 대상이므로 재실행 불필요.
   - 캐시에 해당 iconId png가 없으면("이미지 저장 실패" 목록 출력) 아직 게임 클라이언트가 해당 리소스를 로드한 적 없다는 뜻 — 사용자에게 해당 인격/E.G.O 화면을 인게임에서 열어 캐시를 채운 뒤 재실행하도록 안내.
   - "매칭 실패(스킵)"는 `KR_BattleKeywords.json`에 이름이 아직 없다는 뜻(출시 당일 등 클라이언트 미패치). keyword.json 추가는 유지하고, 게임 패치 후 같은 명령 재실행하도록 안내.

## 인격/E.G.O 키워드 배열과의 관계

- 인격/E.G.O `keyword` 배열은 이 파일에 등재된 `name`만 허용.
- 인격/E.G.O 작업 중 미등재 키워드 필요하면 **이 커맨드 먼저 수행** 후 상위 커맨드 재개.

인자: $ARGUMENTS
