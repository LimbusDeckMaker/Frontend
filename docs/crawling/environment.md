# 환경·의존성

## 크롤링 관련 의존성

스크립트 전용 패키지는 **devDependencies**에 두어, `npm ci --omit=dev` 시 설치되지 않게 할 수 있습니다.

| 패키지 | 위치 | 용도 |
|--------|------|------|
| `puppeteer` | devDependencies | 나무위키·Drive 웹 UI 자동화 (`pure-namuwiki-crawler`, `google-drive-crawler`) |
| `googleapis` | devDependencies | Drive REST API (`google-drive-sync`) |
| `@anthropic-ai/sdk` | devDependencies | `google-drive-crawler` 내 Claude 호출 |
| `dotenv` | devDependencies | 스크립트에서 `.env` 로드 |
| `axios` | **dependencies** (기존) | `ai_parser.js`의 Anthropic HTTP 호출에 사용. 앱 다른 코드에서도 쓰일 수 있어 번들용 deps에 둠 |

추가로 `package.json`에 `"type": "module"`을 두어 `src/scripts/*.js`의 ESM `import`가 Node에서 동작합니다.

프로젝트 루트에서 한 번 설치하면 됩니다.

```bash
npm install
```

## 환경 변수 (`.env`)

스크립트별로 필요한 항목만 설정하면 됩니다.

| 변수 | 필요 스크립트 | 설명 |
|------|----------------|------|
| `ANTHROPIC_API_KEY` | `parse-identity-ai`, `parse-ego-ai`, `google-drive-crawler`(AI 매칭) | Claude API 키 |
| `NEXT_PUBLIC_API_URL` | `google-drive-sync` (`--mode api`) | 백엔드 베이스 URL (`/dictionary/identity` 호출) |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | `google-drive-sync` | JSON 문자열 또는 서비스 계정 키 객체 (Drive 읽기 전용 권장) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `google-drive-sync` | OAuth2용 (서비스 계정 미사용 시) |

OAuth로 인증한 경우 저장되는 토큰 파일: 프로젝트 루트 `.google-drive-token.json` (저장소에 커밋하지 않도록 주의)

## 프로덕션 설치에서 제외하려면

CI에서 `npm ci --omit=dev` 를 쓰면 devDependencies는 설치되지 않습니다. 크롤링은 로컬 개발자만 실행한다는 전제와 맞습니다.
