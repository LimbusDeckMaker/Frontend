# Google Drive API 동기화

## 역할

`google-drive-sync.js`가 Google Drive API로 지정 루트 폴더 아래의 **수감자 폴더 → 인격 폴더** 구조를 읽고, 이미지 파일을 `public/assets/drive/sinners/` 로 내려받습니다.

루트 폴더 ID는 스크립트 상수 `SINNERS_DRIVE_FOLDER_ID`에 있으며, 웹에서 열 때는 다음 형식입니다.

`https://drive.google.com/drive/folders/1cPu9VqNXsrnYO22vLHqrOMudcpaFSDOo`

## 인증

둘 중 하나.

1. **서비스 계정** (권장): `.env`에 `GOOGLE_SERVICE_ACCOUNT_KEY` 로 JSON 키를 넣고, 해당 Drive 폴더를 서비스 계정 이메일과 공유.
2. **OAuth**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` 및 로컬에 `.google-drive-token.json`.

## 실행

```bash
npm run google-drive-sync -- [옵션]
```

`npm`에 인자를 넘기려면 `--` 가 필요합니다.

### 모드 (`--mode`)

| 값 | 동작 |
|----|------|
| `api` (기본) | 백엔드 `GET …/dictionary/identity?…` 로 목록을 받아 `characterNameEn` + `identityNameEn`/`nameEn` 과 Drive 폴더명을 맞춘 뒤 동기화 |
| `drive-all` | Drive만 전부 순회 (API 미사용) |
| `recent` | Drive에서 폴더 `modifiedTime` 기준 **가장 최근 인격 1개**만 |
| `recent-n` | 같은 기준으로 최신 **n개** (`-n` 으로 개수, 기본 5) |

### 기타

- `--force`: 로컬에 파일이 있어도 다시 받아 덮어씀.
- `--help` / `-h`: 도움말.

예시:

```bash
npm run google-drive-sync -- --mode api
npm run google-drive-sync -- --mode drive-all
npm run google-drive-sync -- --mode recent-n -n 3
npm run google-drive-sync -- --mode api --force
```

`--mode api` 는 `NEXT_PUBLIC_API_URL` 이 필요합니다.

## 의존성

- `googleapis`, `dotenv` (devDependencies)
