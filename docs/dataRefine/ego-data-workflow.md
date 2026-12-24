# Limbus E.G.O 데이터 추가 워크플로 (CLI 지침)

이 문서는 **E.G.O ID로 `extract_ego.py`를 실행한 결과 txt(레벨별 텍스트 + 구조화 수치) + 나무위키 틀 형식 E.G.O HTML(출시일/획득방법/공격레벨 대조)** 을 받아 프론트엔드 레포의 상수 파일에 반영하는 과정을 정의한다. CLI 에이전트(예: Claude Code)에 그대로 전달해 사용한다.

대상 입력 파일: `C:\Users\Jiho Park\Github\Frontend\docs\dataRefine\egoHtmlData`

인격(Identity) 워크플로는 [identity-data-workflow.md](./identity-data-workflow.md) 참고. 평문 변환 규칙(§1-1)과 키워드 등재 규칙은 두 워크플로가 공유한다.

---

## 0. 입력과 트리거

### 0-0. ID 기반 추출 (기본 소스)

E.G.O ID 5자리: `2` + `캐릭터ID(2자리)` + `순번(2자리)` (예: `20610` = 홍루(06)의 E.G.O, `21210` = 그레고르(12)의 E.G.O).

```bash
cd docs/dataRefine
python extract_ego.py 20610
```

→ `C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트\output_<ID>\` 에 `<ID>_전체데이터.txt` + 이미지(webp) 저장. ID를 모르면 게임 설치폴더 `Localize\kr\KR_Egos.json`에서 E.G.O명으로 `id` 검색(동명 E.G.O가 수감자별로 여러 개일 수 있음 — `desc`의 수감자명으로 구분).

`extract_ego.py`는 로컬라이즈(`KR_Egos`, `EN_Egos`, `KR_Skills_Ego_Personality-<CID>`, `KR_Passive_Ego`, `KR_EGO_Get_Condition`) + 원격 캐시(`ego-<cid>`, `ego-skill-<cid>`, `passive-ego` — **캐시 이름의 cid는 0 패딩 없음**, 예 `ego-6`)를 읽어 아래 값을 **자동 산출**한다.

| 자동 산출됨 (txt에 표기)                                             | 소스(캐시 필드)                                   | 나무위키 HTML/수동 필요                      |
| -------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------- |
| `name`(KR), EN명                                                     | `KR_Egos` / `EN_Egos`                             | `character`(수감자 KR명) — HTML `수감자`     |
| `egorank`, `season`                                                  | `ego-<cid>`.`egoType`, `season`                   | `birth` — HTML `출시시기` (`updatedDate`는 패치 날짜라 사용 금지) |
| `resistance[7]`                                                      | `attributeResistList` (죄악 타입명으로 매칭, WHITE/BLACK 제외) | `get` — HTML `획득방법` (`KR_EGO_Get_Condition`에 있으면 그쪽 우선 참고) |
| `cost[7]`                                                            | `requirementList`                                 | `attack` — txt의 `attack(추정)`을 HTML `공격레벨`과 대조 |
| skill1=각성 / skill2=침식 슬롯                                       | `awakeningSkillId` / `corrosionSkillId`           | —                                            |
| `prop`, `type`, `power`, `coinpower`, `coin`, `weight`, `mental`     | `ego-skill-<cid>`.`skillData` (§1-4 표)           | —                                            |
| 파괴 불가 코인                                                       | 코인 `abilityScriptList`의 `SuperCoin`            | —                                            |
| Lv3/Lv4 스킬 텍스트, 패시브 텍스트                                   | `KR_Skills_Ego_Personality-<CID>` / `KR_Passive_Ego` | —                                         |

HTML과 txt(게임 데이터)의 **텍스트·이름이 다르면 게임 데이터를 우선**한다(나무위키 오기/구버전 가능). 차이는 완료 리포트에 명시한다.

| 트리거(사용자가 주는 것)                                  | 동작                                                     |
| --------------------------------------------------------- | -------------------------------------------------------- |
| E.G.O ID (+ 나무위키 틀 형식 E.G.O HTML)                  | §0-0 추출 → (HTML에 `전용 키워드` 표 있으면 §2-0 먼저) → §1 `egoData.json` 추가 |
| "keyword 추가 내용" + 키워드 정의 텍스트                  | §2 `keyword.json` 추가 (identity 워크플로 §4와 동일 규칙) |
| E.G.O 영문 문자열 + Drive 폴더 URL                        | §3 에셋 다운로드/변환/저장                                |

ID 없이 HTML만 주어지면 `KR_Egos.json`에서 ID를 찾아 §0-0부터 수행한다. 게임 캐시에 해당 E.G.O가 없으면(추출 결과 수치 누락) HTML 값으로 채우고 리포트에 명시.

갱신 대상 파일·경로

- `src/constants/egoData.json`
- `src/constants/keyword.json` (미등재 키워드가 있을 때만)
- `public/assets/drive/sinners/<Sinner>/ego/<EgoName>/` (에셋)

전제

- **`sync3` ≠ `sync4` 가능**: 스킬 텍스트는 Lv3→`sync3`, Lv4→`sync4` (§0-1). 나무위키 틀은 **Lv4 텍스트 한 벌만** 담으므로 HTML만으로 sync3을 채우지 않는다.
- `power`, `coinpower`, `coin`, `weight`, `mental`은 숫자형 저장.
- `cost`, `resistance`는 항상 길이 7 배열, 죄악 순서 고정: **[분노, 색욕, 나태, 탐식, 우울, 오만, 질투]**.

### 0-1. txt → sync3/sync4 매핑

- `[각성 <sid>] -> skill1`, `[침식 <sid>] -> skill2` 블록.
- `▶ Lv3 수치` / `▶ Lv3 텍스트` → `sync3`, `▶ Lv4 수치` / `▶ Lv4 텍스트` → `sync4`. 수치·텍스트 모두 필드별로 "요청 레벨 이하 최대 항목" fill-down이 이미 적용돼 있다(`(Lv2 데이터 - 이 레벨에서 변경 없음)` 표기도 그대로 유효).
- 텍스트: 코인 번호 없는 줄 → `hit.start`(줄바꿈 `\n`), `[코인K] ...` 줄 → `hit.hK`(같은 코인 여러 줄은 `\n`으로 연결, `[코인K]` 접두 제거).
- 패시브는 레벨 구분 없음 → sync3/sync4 동일. 빈 줄은 `\n\n`.

---

## 1. `egoData.json` 추가

최상위는 E.G.O 객체의 **배열**. 새 E.G.O는 **기존 항목을 유지한 채** 배열 끝에 객체 하나로 추가한다(append).

### 1-1. HTML → 평문 변환 규칙

identity-data-workflow.md §1-1과 동일.

| 원본                                       | 변환                            |
| ------------------------------------------ | ------------------------------- |
| `<br>` / `<br />`                          | `\n`                            |
| `<br><br>` / `<br /><br />`                | `\n\n` (패시브 문단 구분)       |
| `<span style="...">X</span>`               | `X` (색상 태그 제거, 내용만)    |
| `<s>텍스트</s>`                            | `텍스트`                        |
| `<i>...</i>`                               | 내용 유지                       |
| `\,` (틀 이스케이프 콤마)                  | `,`                             |
| `[적중시]`, `[크리티컬 적중 시]`, `[공격 시작 전]`, `[공격 종료시]`, `[사용시]`, `[피아식별불가]`, `[사용 효과]`, `[검계 우두머리 ... 전용 상시 효과]` 등 대괄호 태그 | **그대로 유지** |

`color: LightGreen` span은 거의 대괄호 태그를 감싸고 있으므로, 태그 제거 후 대괄호 텍스트만 남는다.

### 1-2. 최상위 필드

| 키           | 소스                                | 비고                                                                            |
| ------------ | ----------------------------------- | ------------------------------------------------------------------------------- |
| `birth`      | `출시시기`                          | `YYYY/MM/DD` (`2026.06.11` → `2026/06/11`)                                      |
| `name`       | `EGO`                               | E.G.O명. 부제(`[着影揮刀]`) 등 한자 부기는 제거하고 한글만. 예: `착영휘도`     |
| `name_en`    | txt `- E.G.O명(EN): <값>`           | 그대로 저장(한자 부기 포함, 가공 금지)                                          |
| `character`  | `수감자`                            | 예: `뫼르소`                                                                    |
| `egorank`    | 등급 플래그                         | 틀에서 `ZAYIN=`, `TETH=`, `HE=`, `WAW=`, `ALEPH=` 중 **값이 있는(존재하는) 키 = 등급**. 대문자 그대로 저장. |
| `resistance` | `<죄악>내성<단계>=`                 | **길이 7 배열**, 죄악 순서 `[분노, 색욕, 나태, 탐식, 우울, 오만, 질투]`. 단계 한글 그대로(`보통`, `견딤`, `취약`, `내성`). |
| `get`        | `획득방법`                          | 평문 변환                                                                       |
| `get_type`   | `get` 문자열로 판정                 | `발푸르기스`→`WALPURGIS` > `이벤트`→`EVENT` > `시즌`→`SEASON` > 그 외 상시·통상→`PERMANENT` (위에서부터 첫 매칭). 판정 불가 시 질문. |
| `season`     | `시즌`                              | 숫자 부분만 문자열로(`7 [이벤트]` → `"7"`). 이벤트/외전 등 태그는 별도 저장 안 함. |
| `sync3` / `sync4` | 아래 §1-3                      | txt Lv3 / Lv4 (§0-1)                                                            |
| `keyword`   | 본문 등장 키워드                    | 문자열 배열(§1-6)                                                               |

### 1-3. sync 블록 구조

```
{
  "cost": [<7개 죄악 자원, 숫자>],
  "skill1": <스킬객체 — 각성>,
  "skill2": <스킬객체 — 침식>,
  "pass1": { "name": "<패시브명>", "passdescription": "<평문>" }
}
```

- `cost`는 `<죄악>코스트자원=N` 매핑. 미지정 죄악은 `0`.
  - 예: `분노코스트자원=1, 오만코스트자원=4, 질투코스트자원=1` → `[1, 0, 0, 0, 0, 4, 1]`
- `skill1` ← 각성스킬, `skill2` ← 침식스킬. **항상 2개 스킬**.
- `pass1`은 객체 1개(인격 데이터의 `pass1` 배열과 다르게 단일).

### 1-4. 스킬 객체

```
{
  "attack": "62(-3)",            // 공격레벨 (틀 `공격레벨=각성 / 침식`, sync3·sync4 동일)
  "mental": <정신력 소모, 숫자>,  // txt mpUsage → 틀 정신소모력 → 등급 기본값 (§1-7)
  "skilltype": "공격",
  "name": "각성" | "침식",
  "coin": <코인 수, 숫자>,         // <스킬>코인N= 표기에서 N의 최댓값 (또는 코인N효과 존재 여부로 판정)
  "type": "<공격유형>",            // 참격/관통/타격
  "prop": "<죄악속성>",            // 상위 `죄악`과 동일
  "power": <스킬위력, 숫자>,
  "coinpower": <코인위력, 숫자>,   // "+4" → 4 / "-2" → -2
  "weight": <공격가중치, 숫자>,
  "hit": {
    "start": "<코인효과(공통)>",
    "h1": "<코인1효과>", "h2": "<코인2효과>", "h3": "<코인3효과>", "h4": "<코인4효과>", "h5": "<코인5효과>",
    "end": ""
  }
}
```

txt 수치 → 필드 (`ego-skill-<cid>`.`skillData` 원본 필드)

| 필드        | 원본                                   | 변환                                                   |
| ----------- | -------------------------------------- | ------------------------------------------------------ |
| `prop`      | `attributeType`                        | CRIMSON 분노 / SCARLET 색욕 / AMBER 나태 / SHAMROCK 탐식 / AZURE 우울 / INDIGO 오만 / VIOLET 질투 |
| `type`      | `atkType`                              | SLASH 참격 / PENETRATE 관통 / HIT 타격                 |
| `power`     | `defaultValue`                         | 그대로                                                 |
| `coinpower` | `coinList[].operatorType` + `scale`    | ADD → `+scale`, SUB → `-scale`. 코인별로 다르면 txt에 `⚠코인별 코인위력` 표시 → `AskUserQuestion` |
| `coin`      | `len(coinList)`                        | 그대로                                                 |
| `weight`    | `targetNum`                            | 그대로 (20610·21210 두 건에서 나무위키 `공격가중치`와 일치 확인. 일부 E.G.O는 sync3/4에서 값이 바뀜 → sync별로 기록) |
| `mental`    | `mpUsage`                              | 스킬별 값(각성/침식이 다를 수 있음, 예 15/20)          |
| `attack`    | `skillLevelCorrection`                 | **가설** `(60+보정)(보정-5 부호표기)` — 20610에서만 나무위키와 일치. 항상 HTML과 대조 |

`resistance` 값 → 라벨(관측값만): `2` 취약 / `1` 보통 / `0.75` 견딤 / `0.5` 내성. txt에 `?<값>`으로 나오면 미등록 값이므로 `AskUserQuestion`.

규칙

- `attack`: 나무위키 틀 `공격레벨=A / B`는 **A = 각성(skill1), B = 침식(skill2)** 이며 sync3/sync4 모두 같은 값. txt의 `attack(추정)`과 일치하는지 대조하고, 다르면 리포트에 명시 후 HTML 값 사용.
  - 근거: ① `skillLevelCorrection`은 sync3/4(gaksungLevel>1)에서 **한 번도 덮어써지지 않음**(홍루 E.G.O 8종 전수 확인) → 게임 데이터상 공격 레벨은 동기화 단계로 바뀌지 않고 스킬마다 다름(예 20603 각성 1 / 침식 5). ② 같은 틀의 `정신소모력=15 / 20`이 `mpUsage` 각성 15 / 침식 20과 일치. ③ 20610 보정 각성 2 / 침식 3 ↔ `62(-3) / 63(-2)`.
  - ⚠️ 기존 입주 신고(21210) 항목은 과거 규칙(A=sync3, B=sync4)으로 `63(+3)`/`64(+4)`가 입력돼 있음. 게임 데이터상 두 스킬 보정 모두 3 → 추정 `63(-2)`. 수정 여부는 사용자 확인 사항.
- `mental`: 틀 `정신소모력=A / B`도 **A = 각성, B = 침식**. txt `mental` 값 우선.
- `hit.start` = 틀의 `<스킬>코인효과` (공통 효과).
- `h1..h5` = `<스킬>코인1효과`..`<스킬>코인5효과`. 사용 안 하는 칸은 `""`.
- `end`는 E.G.O에서 거의 사용하지 않으므로 기본 `""`.
- `coin`은 `<스킬>코인N=`의 N 최댓값(예: `침식스킬코인4=` 존재 → `coin: 4`). `각성스킬코인2=`가 명시 없어도 `각성스킬코인2효과`가 있으면 coin=2.
- 파괴 불가 코인: txt에서는 해당 코인 첫 줄에 `[코인K] 파괴 불가 코인`이 이미 나오므로 그대로 `hK` 맨 앞 줄이 된다(`파괴 불가 코인\n...`). HTML만 쓸 때는 `<스킬>파괴불가코인K=` 플래그가 있으면 해당 코인 효과 텍스트 맨 앞에 `파괴 불가 코인\n`을 붙인다.
- `prop`은 txt `prop`(게임 `attributeType`) 사용. HTML만 쓸 때는 최상위 `죄악=`.

### 1-5. 패시브 객체 (`pass1`)

```
{ "name": "<패시브명>", "passdescription": "<평문>" }
```

- `패시브이름` → `name`
- `패시브설명` → `passdescription` (평문 변환, `<br><br>`→`\n\n`, `<br>`→`\n`)
- 인격 데이터와 달리 `prop`, `poss`, `posstype` 필드가 없다.

### 1-6. `keyword` 배열

해당 E.G.O가 사용하는 자원/상태/버프 키워드 문자열 배열.

수집 방법

- HTML 본문(스킬 효과 + 패시브 설명)에서 색상 span(`yellow`, `Red`, `brown` 등 — 대소문자 무시) 내용 + 본문에 명시적으로 언급된 시스템 키워드(예: `파괴 불가 코인`)를 모두 수집해 중복 제거.
- **`keyword.json`에 `name`으로 등재된 항목만 유지**한다. 미등재 키워드는 §2 절차로 먼저 정의 추가 후 포함(HTML `전용 키워드` 표 항목은 §2-0에서 이미 등재됨).
- **특수 충전**: 수집한 키워드 중 특수 충전으로 정의된 것(예: `보존`)이 있으면 바로 뒤에 `충전`을 추가한다(`충전 횟수`는 추가하지 않음). 판정 기준은 [`identity-data-workflow.md`](./identity-data-workflow.md) §1-6 "특수 충전 규칙"과 동일.
- 대괄호 태그(`[적중시]`, `[피아식별불가]`, `[사용 효과]` 등)는 키워드가 아니므로 제외.
- 배열 순서는 등장 순서(스킬1 → 스킬2 → 패시브) + 자원·횟수가 함께 있는 경우 자원 → 횟수 순.

예(착영휘도): `["출혈", "출혈 횟수", "호흡", "호흡 횟수", "추모주", "피해량 증가", "참격 취약", "파괴 불가 코인", "원한", "맺혀가는 응어리", "한 서린 검집"]`.

### 1-7. `mental` 기본값 (txt·HTML 모두 미명시 시에만 — fallback)

txt `mental`(게임 `mpUsage`)이 우선이고, 그다음 틀의 `정신소모력=` 값. 둘 다 없을 때만 아래 등급 기본값으로 채운다:

| egorank | 기본 mental |
| ------- | ----------- |
| ZAYIN   | 20          |
| TETH    | 20          |
| HE      | 20          |
| WAW     | 20          |
| ALEPH   | 20          |

> **주의**: 실제 게임 수치는 스킬마다 다르다(예: 거절선포 각성 15 / 침식 20). 이 표는 데이터가 전혀 없을 때만 쓴다.

### 1-8. 삽입 방법

기존 항목은 지우지 않는다. 배열 마지막 객체 뒤에 `,`를 추가하고 새 객체를 삽입한다. 들여쓰기는 기존 항목과 동일하게 2-space. 최종적으로 JSON 파싱이 통과해야 한다(`node -e "JSON.parse(require('fs').readFileSync(path,'utf8'))"` 등으로 검증).

---

## 2. `keyword.json` 추가 — 트리거 "keyword 추가 내용"

identity-data-workflow.md §4와 동일.

`{ "name", "content" }` 객체 배열.

- 사용자가 키워드 정의 텍스트를 주면 `name`/`content`로 파싱한다.
- **`name` 기준 중복 검사**: 이미 있는 이름은 제외하고, 없는 항목만 배열 끝에 추가.
- `content`는 §1-1 평문 변환 규칙을 따른다(불릿 `-`, 하위 `·` 또는 `⋅` 유지, 줄바꿈 `\n`).
- §1-6의 `keyword` 배열에 새 키워드를 넣으려면 **이 절차를 먼저 수행**한 뒤 E.G.O 객체에 추가한다.

E.G.O 사이드 이펙트로 본문 내에 등장하는 보조 키워드(예: `한 서린 검집` 안에서 부여되는 `본국검 - 진전 전수`)도 정의가 주어졌다면 함께 등재한다.

### 2-0. `egoHtmlData`의 `전용 키워드` 표 — §1보다 먼저

`egoHtmlData` 끝에 `'''전용 키워드'''` 접기 표가 있으면 §1 전에 처리한다(§1-6 `keyword` 배열 필터가 `keyword.json` 기준이므로 순서 고정). 표가 없으면 skip.

1. 행 `|| [[파일:림버스컴퍼니_<이름>.png|width=25px]][br]'''<이름>''' || <설명> ||` 마다 `name` = `'''<이름>'''`, `content` = 설명 셀 (파싱·평문 변환은 [`keyword.workflow.md`](./keyword.workflow.md) §3-1).
2. `name` 중복 검사 → 미등재만 `keyword.json` 끝에 append → JSON 파싱 검증.
3. 신규분 아이콘: `python docs/dataRefine/extract_keyword_batch.py "<이름1>" ...` → `public/assets/keyword/<이름>.webp`. 출시 당일이라 `KR_BattleKeywords.json`에 이름이 없으면 "매칭 실패(스킵)" — 게임 패치 후 재실행.

예(눈물로 벼려낸 검, 홍루): 표 5행 중 `양극성`은 기존 등재 → skip, `기사의 수호`·`눈물로 벼려낸 검`·`닳아버린 긍지`·`잊혀진 기사의 검` 4건 신규 등재.

---

## 3. 에셋 다운로드 / 변환 / 저장

`identity-data-workflow.md §5`와 같은 구조이되, 폴더 구조만 다르다.

입력: E.G.O 영문 문자열, 수감자 영문명(예: `Meursault`), Drive 폴더 URL.

대상 저장 폴더: `public/assets/drive/sinners/<Sinner>/ego/<E.G.O 영문>/` (없으면 생성).

1. Drive E.G.O 폴더에서 같은 영문 이름 하위 폴더로 진입.
2. 안의 PNG 전부 다운로드 → webp 변환 → 대상 폴더에 저장 (확장자만 `.webp`).
3. 별도 시그니처(SIG) 또는 부패(corrupted) 이미지 폴더가 있으면 동일 패턴으로 받아 같은 폴더에 저장.

`extract_ego.py` 출력 이미지(`<ID>_cg`, `<ID>_e_cg`, `<ID>_awaken_profile`, `<ID>_erosion_profile`, `<ID>_profile_summary`)는 모두 `.webp`로 저장된다 — `src/utils/egoCdnImage.ts`가 CDN에서 `.webp` 고정 조회하므로 CDN 업로드용. 로컬 `public/assets/drive/sinners/<Sinner>/ego/` 폴더는 현재 어떤 수감자에도 없으므로 요청 없이 만들지 않는다.

CLI 구현 메모

- Drive 다운로드: `gdown`, Drive API, 또는 인증된 브라우저 자동화.
- webp 변환: `cwebp input.png -o output.webp` 또는 Pillow `Image.open(p).save(q, "WEBP")`.

---

## 부록 — 착영휘도(뫼르소, HE) 워크 예시 요약

- `egoData.json`:
  - `name:"착영휘도"`, `character:"뫼르소"`, `egorank:"HE"`, `birth:"2026/06/11"`, `season:"7"`.
  - `resistance: ["보통", "견딤", "취약", "보통", "취약", "내성", "보통"]`.
  - `cost: [1, 0, 0, 0, 0, 4, 1]` (분노 1 / 오만 4 / 질투 1).
  - `skill1` = 각성 (참격 / 오만 / coin 2 / power 12 / coinpower 4 / weight 1).
  - `skill2` = 침식 (참격 / 오만 / coin 4, 전 코인 파괴불가 / power 13 / coinpower -2 / weight 3).
  - `pass1.name: "칼끝에 맺힌 술방울"`.
  - sync3 attack `63(+3)`, sync4 attack `64(+4)`. 나머지 동일.
- `keyword.json`: `추모주`, `원한`, `한 서린 검집`, `본국검 - 진전 전수`, `맺혀가는 응어리` 5건 신규 등재.
- `keyword` 배열(11개): `["출혈", "출혈 횟수", "호흡", "호흡 횟수", "추모주", "피해량 증가", "참격 취약", "파괴 불가 코인", "원한", "맺혀가는 응어리", "한 서린 검집"]`.

## 부록 — 거절선포(홍루, ZAYIN, ID 20610) 워크 예시 요약 (ID 기반 첫 적용)

- `python extract_ego.py 20610` → `20610_전체데이터.txt` + 이미지 5장(webp).
- 게임 데이터 자동 산출: `egorank:"ZAYIN"`, `season:"8"`, `resistance: ["취약","보통","보통","보통","보통","취약","견딤"]`, `cost: [0,2,0,0,0,1,2]`.
  - `skill1` 각성: 타격 / 질투 / power 10 / coinpower +6 / coin 2 / weight 3 / mental 15.
  - `skill2` 침식: 타격 / 질투 / power 22 / coinpower -6 / coin 2(전 코인 파괴불가) / weight 3 / mental 20.
- HTML에서: `birth:"2026/09/24"`(캐시 `updatedDate` 20260824는 무시), `get`, `attack` 각성 `62(-3)` / 침식 `63(-2)` (txt 추정값과 일치).
- sync3 ≠ sync4: 각성 합 위력 최대 2/3, 충전 횟수 3/5 증가, 광전 1/2 등 Lv3/Lv4 텍스트 차이 반영.
- HTML ↔ 게임 차이(게임 우선): 패시브명 `아무도 상처받지 않는 도시` → `아무도 상처 받지 않는 도시`, 패시브 `빼기 코인 기본 공격 스킬을 장착하고 있었으면` → `…을 2개 이상 보유했으면`.
- `keyword`: `["충전", "충전 역장", "광전", "파괴 불가 코인"]` (전부 기존 등재).
- 검증: 기존 입주 신고(21210)도 추출해 resistance/cost/power/coinpower/coin/weight/mental이 커밋된 값과 일치함을 확인.
