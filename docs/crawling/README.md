# 크롤링·동기화 도구

나무위키 추출, Google Drive 이미지 동기화, AI 기반 JSON 변환 스크립트를 정리한 문서입니다.  
프로덕션 빌드에는 포함되지 않으며, 로컬에서 `npm install` 후 사용합니다.

## 문서 목록

| 문서 | 내용 |
|------|------|
| [환경·의존성](./environment.md) | devDependencies, `.env` 변수 |
| [나무위키 크롤러](./namuwiki.md) | `npm run crawling` |
| [Google Drive API 동기화](./google-drive-sync.md) | `npm run google-drive-sync` |
| [Google Drive 브라우저 크롤러](./google-drive-crawler.md) | `npm run google-drive-crawler` |
| [AI 파싱](./ai-parse.md) | `parse-identity-ai`, `parse-ego-ai`, `ai_parser.js` |

## 스크립트 요약

| npm 스크립트 | 실행 파일 |
|--------------|-----------|
| `npm run crawling` | `src/scripts/pure-namuwiki-crawler.js` |
| `npm run google-drive-sync` | `src/scripts/google-drive-sync.js` |
| `npm run google-drive-crawler` | `src/scripts/google-drive-crawler.js` |
| `npm run parse-identity-ai` | `src/scripts/parse_identity_ai.js` |
| `npm run parse-ego-ai` | `src/scripts/parse_ego_ai.js` |

`npm run …` 뒤에 스크립트 인자를 넘길 때는 `--` 로 구분합니다. 예: `npm run google-drive-sync -- --mode api`

## 산출물 경로

- 원본 텍스트: `src/scripts/raw/`
- 변환 JSON: `src/scripts/converted/`
- Drive 이미지(동기화 시): `public/assets/drive/sinners/`
