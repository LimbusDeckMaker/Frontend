# AI 파싱 (Identity / EGO)

## 역할

`ai_parser.js`가 Anthropic API(HTTP)로 나무위키 원문을 구조화된 JSON 규칙에 맞게 변환합니다.  
진입 스크립트는 인격용과 에고용이 나뉘어 있습니다.

| npm 스크립트 | 파일 | 출력 |
|--------------|------|------|
| `npm run parse-identity-ai` | `parse_identity_ai.js` | `src/scripts/converted/<입력파일명>_converted.json` |
| `npm run parse-ego-ai` | `parse_ego_ai.js` | 동일 |

## 실행

입력은 `src/scripts/raw/` 에 있는 텍스트 파일 경로를 권장합니다.

```bash
npm run parse-identity-ai -- src/scripts/raw/example.txt
npm run parse-ego-ai -- src/scripts/raw/ego_example.txt
```

## 환경

- `ANTHROPIC_API_KEY` (필수)

## 의존성

- `axios` (Anthropic REST 호출), `dotenv` (devDependencies)

## 검증·실패 시

`parse_identity_ai.js`는 `validateParsedData` 등으로 결과를 검사합니다. 실패 시 로그와 함께 원문·응답을 파일로 남기는 분기가 있을 수 있으니 스크립트 출력을 확인하세요.

## 데이터 스키마

스킬·동기화·EGO 비용 배열 등 세부 필드는 `ai_parser.js` 안의 프롬프트와 검증 로직이 단일 기준입니다. JSON 샘플이 필요하면 해당 파일의 예시 블록을 참고하는 것이 가장 정확합니다.
