# 나무위키 크롤러

## 역할

`pure-namuwiki-crawler.js`가 Puppeteer로 나무위키 편집/뷰를 열고, 클립보드로 원문 텍스트를 가져와 `src/scripts/raw/` 등에 저장합니다. CAPTCHA가 뜨면 브라우저에서 수동으로 해결한 뒤 진행합니다.

## 실행

```bash
npm run crawling -- "<나무위키_URL>"
```

URL에 섹션 앵커가 있으면(`#s-2.3.7` 등) 해당 구간 추출에 사용됩니다.

## 의존성

- `puppeteer` (devDependency)

## 출력

- 기본적으로 `src/scripts/raw/` 아래에 텍스트 파일이 생성됩니다. (스크립트 내 옵션·플로우에 따라 파일명이 정해짐)

## 다음 단계

원본 텍스트를 JSON으로 바꿀 때는 [AI 파싱](./ai-parse.md)의 `parse-identity-ai` 또는 `parse-ego-ai`를 사용합니다.
