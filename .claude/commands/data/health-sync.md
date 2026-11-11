---
description: 인게임 캐시 인격 체력(Lv65)과 운영 DB identity.health 대조 → 최신화 UPDATE SQL 생성 + 반영 검증
argument-hint: [--skip-scan (캐시 재스캔 생략, 기존 identityHealth.json 사용)]
allowed-tools: Read, Edit, Write, Grep, Glob, Bash
---

# Identity Health Sync Workflow

인게임 Unity 캐시의 인격 체력을 SSOT로 운영 DB `baslimbus.identity.health`를 최신화한다.
**DB 쓰기는 사용자가 DBeaver에서 직접 실행한다.** Claude는 읽기 전용 조회와 SQL 생성만 한다.

산출물 폴더: `C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트\output_health\` (이하 `OUT`)

## 실행 순서

1. **인게임 체력 추출** (`$ARGUMENTS`에 `--skip-scan` 있으면 생략)
   - `python docs/dataRefine/extract_health.py` (캐시 스캔 약 2~3분, `timeout` 600000).
   - 결과: `OUT\identityHealth.json` (`[{sinner, name, health}]`), `OUT\identityHealth.txt` (`수감자 / 인격명 / 체력`).
   - 소스: TextAsset `personality-01..12` + 챕터 번들 `personality-a<N>c<N>p<N>`. **챕터 번들 누락 금지** — 흑수 - 사, 검지 수행자 등 실제 인격이 들어 있다. `personality-x1p1c1`(400xxx)은 인격 아님.
   - 체력 = `hp.defaultStat + hp.incrementByLevel × 65`, 반올림(.5 올림). Python `round()` 금지(banker's rounding).
   - 검증: 최신 인격 1개를 `extract_id.py` 결과 `<ID>_전체데이터.txt`의 `스테이터스 - 체력`과 대조.

2. **DB 읽기 (읽기 전용)**
   - 사용자에게 운영 DB 읽기 전용 조회 승인을 받은 뒤 실행.
   - `node docs/dataRefine/read_identity_db.cjs "OUT\db_identity.json"`
   - 출력에 `transaction_read_only: on` 확인. `identity` 테이블의 `id, sinner_id, name, health`만 읽는다.
   - 접속 정보는 `../Limbus-BackRepo/.env`. **자격증명 출력·로그 금지.** 다른 테이블 조회 금지.

3. **대조 + SQL 생성**
   - `python docs/dataRefine/diff_health.py "OUT\db_identity.json"`
   - `sinner_id` = `src/constants/sinners.json` 순서(1부터, 히스클리프 = 7).
   - 매칭 키 (수감자, 인격명). 인격명은 공백·`・`/`·`·`【】`/`[]` 차이만 무시.
   - `DB에만` / `캐시에만` / `중복`이 0이 아니면 SQL 넘기기 전에 원인 확인(이름 표기 차이, 캐시 미로드 인격 등).
   - 결과: `OUT\update_identity_health.sql`. 각 UPDATE에 `AND health = '<기존값>'` 가드 → 재실행 안전.

4. **리포트 → 사용자에게 SQL 전달**
   - 일치 / 업데이트 수, 증감 분포.
   - `확인 필요` 행(감소 또는 +20 이상)은 따로 나열. 레벨 상한 상향(Lv55/60 → 65)이면 +11~17 / +22~34 패턴이 정상.
   - SQL 파일은 `SendUserFile`로 전달. **Claude가 UPDATE 실행 금지.**
   - DBeaver 실행 안내:
     - 에디터 클릭(선택 없이) → **Alt+X** (Execute SQL Script). Ctrl+Enter는 커서 위치 문장 1개만 실행됨.
     - "disable result set fetching?" 대화상자 → **Yes**.
     - Statistics의 `Updated Rows`가 SQL 헤더의 행 수와 같은지 확인.

5. **반영 검증**
   - 사용자가 실행 완료 알리면 다시 읽기: `node docs/dataRefine/read_identity_db.cjs "OUT\db_identity_after.json"`
   - `python docs/dataRefine/diff_health.py "OUT\db_identity_after.json"` → `업데이트 없음` + 미매칭 0이면 완료.
   - 남은 행이 있으면 목록과 원인(부분 실행 등) 보고 → 같은 SQL 재실행 안내(가드로 중복 반영 없음).
   - `db_identity.json`(실행 전)과 비교해 행 추가·삭제, `sinner_id`/`name` 변경, UPDATE 대상 외 행의 health 변경이 없는지 확인.

## 주의

- `Limbus-BackRepo/.env`는 `.gitignore` 대상. 커밋 금지.
- DB `health`는 문자열(varchar) 컬럼 → SQL 값은 `'280'`처럼 따옴표.
- 캐시는 현재 설치된 게임 버전 기준. 패치 직후엔 게임 실행으로 캐시를 갱신한 뒤 1단계 실행.
- 캐시에 없는 신규 인격은 `DB에만`으로 표시됨 → 인게임에서 해당 인격 화면을 열어 캐시를 채운 뒤 재실행.

인자: $ARGUMENTS
