# Google Drive 브라우저 크롤러

## 역할

`google-drive-crawler.js`는 **브라우저(Puppeteer)** 로 Drive 웹 UI를 조작해 폴더·파일을 찾고, 나무위키에서 추출한 인격명과 AI(Claude)로 매칭한 뒤 이미지를 `public/assets/drive/sinners/` 쪽으로 받는 **대화형** 플로우를 제공합니다.  
API 기반 일괄 동기화는 [Google Drive API 동기화](./google-drive-sync.md)를 쓰는 편이 단순합니다.

## 실행

```bash
npm run google-drive-crawler -- "<나무위키_URL>"
```

나무위키 URL을 인자로 넣습니다. 내부에서 텍스트 추출 → Sinner/Identity 매칭 확인 → Drive에서 이미지 복사까지 진행합니다.

## 환경

- `ANTHROPIC_API_KEY`: Claude API (매칭·추출 파이프라인에 사용)

## 의존성

- `puppeteer`, `@anthropic-ai/sdk`, `dotenv` (devDependencies)
