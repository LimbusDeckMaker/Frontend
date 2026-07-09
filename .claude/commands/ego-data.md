---
description: 나무위키 E.G.O HTML을 egoData.json / keyword.json / 에셋에 반영
argument-hint: [HTML 경로 또는 E.G.O 이름 힌트]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# E.G.O Data Workflow

`docs/dataRefine/ego-data-workflow.md`의 SSOT 지침을 그대로 실행한다.

## 실행 순서

1. **워크플로 문서 로드**
   - `docs/dataRefine/ego-data-workflow.md` Read.
   - 평문 변환·키워드 규칙은 identity 워크플로(`docs/dataRefine/identity-data-workflow.md` §1-1)와 공유.

2. **입력 확인**
   - HTML 소스: `docs/dataRefine/egoHtmlData/` 아래 파일 또는 `$ARGUMENTS`.
   - 에셋 작업이 필요하면 E.G.O 영문명 + 수감자 영문명 + Drive 폴더 URL 확인. 없으면 §3 건너뜀.

3. **§1 egoData.json 갱신 (교체 규칙)**
   - 대상: `src/constants/egoData.json`.
   - **기존 배열 전체 삭제 후, 신규 E.G.O 1개만 배열에 포함**한다. append 아님. 최종 배열은 `[신규객체]` 형태.
   - 최상위: `birth`, `name`(한글만, 한자 부기 제거), `character`, `egorank`(ZAYIN/TETH/HE/WAW/ALEPH), `resistance[7]`(분노/색욕/나태/탐식/우울/오만/질투), `get`, `season`(숫자 문자열만), `sync3`, `sync4`, `keyword`.
   - sync 블록: `cost[7]`(죄악 순서 고정), `skill1`(각성), `skill2`(침식), `pass1`(단일 객체).
   - `sync3 == sync4` 복제하되 `attack` 필드는 좌/우 분리 (`63(+3)` vs `64(+4)`).
   - 스킬 스키마 §1-4. `mental` 명시 없으면 20 (§1-7 표).
   - 파괴 불가 코인: `<스킬>파괴불가코인K=` 플래그 있으면 해당 코인 텍스트 앞에 `파괴 불가 코인\n` 접두.
   - `power`/`coinpower`/`coin`/`weight`/`mental` 숫자형.
   - `keyword` 배열: 색상 span(yellow/Red/brown 등, case insensitive) + 명시적 시스템 키워드 수집 → `keyword.json` 등재된 것만 유지. 미등재는 §2 먼저.
   - 순서: 스킬1 → 스킬2 → 패시브. 자원+횟수 함께면 자원→횟수.
   - JSON 파싱 검증.

4. **§2 keyword.json 추가 (필요 시)**
   - 트리거 "keyword 추가 내용" + 정의 텍스트가 있으면 `/keyword` 커맨드 워크플로 위임 또는 인라인 수행.
   - `name` 중복 검사 후 미등재만 배열 끝에 append.
   - 사이드 이펙트 키워드(예: `한 서린 검집` 안의 `본국검 - 진전 전수`)도 정의 주어졌으면 함께 등재.

5. **§3 에셋 다운로드/변환/저장 (선택)**
   - 대상 폴더: `public/assets/drive/sinners/<Sinner>/ego/<EgoEn>/` (없으면 생성).
   - Drive 하위 폴더 진입 → PNG 전부 다운 → webp 변환 → 저장.
   - SIG / corrupted 이미지 폴더 있으면 동일 처리.
   - 도구: `gdown` / Drive API / 브라우저 자동화 + `cwebp` 또는 Pillow.

6. **완료 리포트**
   - 변경 파일, 등급, 저장된 에셋 개수.

## 주의

- 부제/한자(`[着影揮刀]`) 제거, 한글만.
- 대괄호 태그 유지(`[적중시]`, `[피아식별불가]`, `[사용 효과]` 등).
- `\,` → `,`. `<br><br>` → `\n\n`.
- `cost`/`resistance`는 항상 길이 7.

인자: $ARGUMENTS
