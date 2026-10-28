# Vercel Pro → Railway Hobby 이전 런북

> 목표: 월 $20(Vercel Pro) → 약 $8~11(Railway Hobby)
> 기준 데이터 (2026-09): Vercel Fast Data Transfer 월 190GB, Observability 12시간 샘플 4GB

## 전체 순서

| 단계 | 내용 | Vercel 영향 |
|---|---|---|
| ① 트래픽 감축 | 폰트 · image-proxy · PNG | Vercel에서 먼저 적용 (이전 안 해도 사이트가 빨라짐) |
| ② 배포 설정 | Dockerfile · next.config · .dockerignore | 영향 없음 |
| ③ Railway 배포 | `*.up.railway.app`으로 테스트 | Vercel 계속 운영 |
| ④ 도메인 전환 | Cloudflare DNS 변경 | 여기서 트래픽이 Railway로 넘어감 |
| ⑤ 정리 | Vercel 해지 · DNS 정리 | 1주일 안정화 후 진행 |

---

## ① 트래픽 감축 (Vercel에서 먼저)

12시간 샘플 기준 비중: 폰트 54% · `/api/image-proxy` 23% · `/extraction` 에셋 8% · JS/CSS 7%

### 1-1. 폰트 (54%)

현재 `src/app/globals.css`는 TTF/OTF 원본 18개를 참조하고, `font-display` 설정이 없다.

1. **Pretendard (9개 굵기 OTF) → jsDelivr dynamic-subset으로 교체**
   - `globals.css`에서 Pretendard `@font-face` 9개를 삭제한다.
   - 다음 CSS를 추가한다 (버전은 최신 릴리스로 확인):
     `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.css`
   - family 이름이 `Pretendard`로 같으므로 `font-pretendard-*` 클래스는 그대로 쓸 수 있다.
   - 페이지에 필요한 글자 조각만 받게 되고, 파일도 jsDelivr에서 나가므로 **우리 서버 트래픽은 0**이 된다.
2. **GmarketSans 3종 · KOTRA · HSSaemaul · SEBANG · SCDream5 → woff2 + 한글 subset**
   - `pyftsubset`(fonttools)을 쓴다. 대상 글자: 한글 KS X 1001 2350자, ASCII, 한글 자모, 자주 쓰는 기호.
   - `@font-face`를 `src: url(...woff2) format("woff2")`로 바꾸고 `font-display: swap`을 추가한다.
   - 예상 크기: GmarketSans 한 굵기당 0.8~0.9MB → 약 0.3MB.
   - 주의: 2350자 밖의 희귀 글자는 대체 폰트로 표시된다.
3. **ExcelsiorSans · BebasKai (영문 폰트)** → woff2 변환만 한다.
4. **사용처가 0인 폰트 정리 검토**: 클래스 기준으로 `font-eng`(SEBANG)와 `font-content`(SCDream5)가 0회다. 삭제 전에 실제 사용 여부를 브라우저에서 확인한다.

검증: 모든 페이지에서 폰트가 정상으로 보이는지 본다. DevTools Network에서 font 필터를 걸고 받는 용량 합계를 확인한다.

### 1-2. `/api/image-proxy` (23%)

현재 [IdentityCard.tsx:140](src/components/deck/IdentityCard.tsx) · [SortIdentityCard.tsx:19](src/components/deck/SortIdentityCard.tsx)이 모든 인격 이미지를 프록시로 받는다.
이유는 [ShowIdentity.tsx:107](src/components/deck/ShowIdentity.tsx)의 `html2canvas({ useCORS: true })` 캡처 때문이다 (CORS가 없으면 canvas가 오염되어 캡처가 실패한다).

1. **Cloudflare에 CORS 헤더 추가**
   - 경로: `baslimbus.info` zone → Rules → Transform Rules → Response Header Transform Rules → Create
   - 조건: `Hostname equals image.baslimbus.info`
   - 동작: Set static `Access-Control-Allow-Origin` = `*`
   - R2 CORS 정책 대신 이 방법을 쓰는 이유: 헤더가 캐시된 응답에도 항상 붙어서, CORS 없는 캐시 응답이 섞이는 문제가 없다.
2. **코드 수정 (✅ 완료)**
   - `toImageProxyUrl`: CDN URL은 원본을 그대로 반환하고, 나머지 호스트(S3 · CloudFront · gstatic)만 프록시를 유지한다.
   - `crossOrigin` 속성은 붙이지 않는다. 규칙이 모든 응답에 고정 헤더를 붙이므로 없어도 캡처가 되고, 속성을 붙이면 규칙을 설정하기 전에는 이미지 자체가 깨진다 (로컬에서 확인함).
   - CDN URL에 `?cors=1`을 붙인다. CDN 이미지는 `max-age=31536000`(1년)이라, 도감 등에서 CORS 헤더 없이 캐시된 응답을 캡처가 재사용하면 실패한다. 쿼리를 붙인 URL로도 R2가 같은 파일을 응답하는 것을 확인했다.
   - ⚠️ **규칙(1번)을 설정하기 전에 배포하면 덱 캡처가 실패한다** (이미지 표시는 정상).
3. **검증**: `/deck`에서 캡처 버튼을 눌러, 저장된 이미지에 인격 이미지가 모두 나오는지 확인한다. DevTools에서 `/api/image-proxy` 요청이 없어졌는지도 본다.

트레이드오프: `image.baslimbus.info`는 한국에서 Cloudflare 댈러스(DFW, 163ms)를 통해 나간다. 프록시를 제거하면 덱 이미지 첫 로딩이 조금 느려진다. 반대로 프록시를 유지하면 Railway 비용이 월 약 $3 늘어난다.

### 1-3. `/extraction` 에셋 (8%)

- `public/assets/extraction/stage/*.png`를 webp로 변환한다 (품질 80). 대상 예: `FX_Tex_UI_Gacha_BGSpace_Normal.png` 3.1MB, `wall.png` 1.6MB 등.
- 코드의 참조 경로를 함께 바꾼다.
- 검증: 뽑기 연출 화면이 정상으로 나오는지 확인한다.

### 1-4. 효과 측정

Vercel → Observability → Fast Data Transfer (Last 12 hours)에서 확인한다. **목표: 4GB → 1.2GB 이하** (월 약 60GB).

---

## ② 배포 설정 (코드)

### 2-1. `next.config.ts`

```ts
const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.baslimbus.info" }],
        destination: "https://baslimbus.info/:path*",
        permanent: true,
      },
    ];
  },
  // 기존 images / headers 유지
};
```

### 2-2. `Dockerfile` (Next 16은 Node 20.9 이상이 필요하므로, 현재 Node 18로는 빌드가 실패한다)

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* 값은 빌드할 때 번들에 박힌다. Railway Variables는 ARG로 선언해야 빌드 단계에 전달된다
ARG NEXT_PUBLIC_CDN_URL
ARG NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

`PORT`는 Railway가 자동으로 주입하고, standalone `server.js`가 이 값을 읽는다.

### 2-3. `.dockerignore`

현재 주석 처리된 `# .env`와 `# .next`를 활성화한다: `.env*`, `.next`

### 2-4. 로컬 검증 (선택, Docker Desktop 필요)

```bash
docker build --build-arg NEXT_PUBLIC_CDN_URL=https://image.baslimbus.info --build-arg NEXT_PUBLIC_API_URL=https://baslimbus.onrender.com -t basl .
```

```bash
docker run -p 3000:3000 -e DATABASE_URL="<값>" basl
```

---

## ③ Railway 배포

1. railway.com에 GitHub로 로그인하고 **Hobby($5)**를 결제한다.
2. New Project → Deploy from GitHub repo → **Configure GitHub App** → GitHub organization을 선택하고 이 repo에 접근을 허용한다 (org owner 권한 필요).
3. 서비스 Settings
   - Source: 브랜치 `main` (push하면 자동 배포)
   - Region: **Southeast Asia (Singapore)**
   - Replicas: **1** (ISR 캐시와 `revalidateTag`가 인스턴스별로 따로 동작하므로 2개 이상은 금지)
   - Healthcheck Path: `/` (무중단 배포용)
4. Variables: Vercel → Project → Settings → Environment Variables (Production) 값을 복사한다.
   - `NEXT_PUBLIC_CDN_URL`, `NEXT_PUBLIC_API_URL`
   - `DATABASE_URL` (Supabase 도쿄 pooler)
   - `AUTH_SECRET`, `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET` (next-auth v5 + Discord 로그인)
   - **`AUTH_TRUST_HOST=true`**: Vercel에서는 자동으로 처리되지만 Railway에서는 직접 넣어야 한다. 없으면 로그인이 `UntrustedHost` 에러로 실패한다.
   - **`AUTH_URL`**: 필수. 없으면 standalone 서버의 요청 URL이 `0.0.0.0:8080`으로 잡혀서 Discord `redirect_uri`가 깨진다.
     - 테스트 단계: `https://<railway 주소>`
     - 도메인 전환(④) 때 `https://baslimbus.info`로 바꾼다.
   - 변수 이름은 정확히 `AUTH_DISCORD_ID` / `AUTH_DISCORD_SECRET`이어야 한다. `.env`에 있는 옛 이름 `DISCORD_CLIENT_ID`는 읽지 않으므로, 그 이름으로 넣으면 `client_id=undefined`가 된다.
   - 선택: `*.up.railway.app`에서 로그인까지 테스트하려면 Discord Developer Portal → OAuth2 → Redirects에 `https://<railway 주소>/api/auth/callback/discord`를 추가한다.
5. 배포한 뒤 Build Logs에서 성공 여부를 확인한다.
6. Settings → Networking → **Generate Domain** → 발급된 `xxx.up.railway.app`에서 다음을 점검한다.
   - [ ] `/`, `/identity`, `/identity/[id]`, `/ego`, `/ego/[id]`, `/tier`, `/keyword`, `/passive`
   - [ ] `/deck`: 덱 저장/불러오기, 캡처
   - [ ] `/extraction`: 뽑기 연출, 사운드
   - [ ] 게시판: `/api/posts` 조회·작성·좋아요 (DB 연결)
   - [ ] `/sitemap.xml`, `/robots.txt`
7. Workspace Settings → Usage에서 **사용량 한도**를 설정한다 (예: $15).

---

## ④ 도메인 전환 (Cloudflare)

hosting.kr은 **변경하지 않는다** (네임서버는 Cloudflare 그대로 유지).

### 롤백용 현재 값 (반드시 기록)

| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `baslimbus.info` | `216.150.1.1` | DNS only |
| CNAME | `www` | `e0b843ddc693a250.vercel-dns-017.com` | DNS only |

### 전환 절차 (트래픽 적은 시간대에 진행)

1. Railway 서비스 → Settings → Networking → **+ Custom Domain**
   - `baslimbus.info` 추가 → 표시되는 CNAME 대상(`xxxx.up.railway.app`)과 TXT(표시되는 경우)를 기록한다.
   - `www.baslimbus.info` 추가 (Hobby 한도 2개를 모두 사용)
   - 포트는 Railway가 감지한 값을 그대로 선택한다.
2. Cloudflare → `baslimbus.info` → DNS
   - A `baslimbus.info` **삭제** → CNAME `@` → Railway 대상 추가. **Proxy: DNS only(회색 구름)**
     (Cloudflare가 apex CNAME을 자동으로 평탄화해 준다)
   - CNAME `www` 수정 → Railway가 준 www 대상으로 변경. **DNS only**
   - Railway가 TXT를 요구하면 추가한다.
   - **건드리지 말 것**: `image` (R2, Proxied), `google-site-verification` TXT
   - ⚠️ **Proxied(주황 구름)로 켜지 말 것**: 한국 사용자가 댈러스를 거치게 된다 (측정값 163ms).
3. Railway 도메인 상태가 ✅(인증서 발급 완료)가 될 때까지 기다린다. TTL이 Auto(5분)라 보통 수 분이면 끝난다.
   - 그다음 Railway Variables에서 `AUTH_URL`을 `https://baslimbus.info`로 바꾸고 재배포한다.
4. 검증
   - 응답 헤더에 `x-vercel-id`가 없고 Railway 응답인지 확인한다: `curl -I https://baslimbus.info`
   - `https://www.baslimbus.info`가 308로 apex로 리다이렉트되는지 확인한다.
   - ③-6 체크리스트를 실제 도메인에서 다시 점검한다.
5. **문제가 생기면 롤백**: 위 표의 A · CNAME 값으로 되돌린다. 5분 안에 Vercel로 돌아간다 (Vercel은 아직 운영 중).

---

## ⑤ 정리 (1주일 안정화 후)

1. Railway → Usage에서 실제 비용이 예상치($8~11)와 맞는지 확인한다.
2. **DB 확인**: `DATABASE_URL`은 Supabase(`aws-1-ap-northeast-1.pooler.supabase.com`)라 Vercel을 해지해도 영향이 없다. 단, Vercel → Integrations에서 Supabase를 Vercel Marketplace로 연결했다면 먼저 연결을 해제한다.
3. Vercel: Project → Domains에서 도메인 제거 → 프로젝트 삭제 → Team Settings → Billing에서 Pro를 해지한다.
4. Cloudflare DNS: `_vercel` TXT 2개를 삭제한다. `google-site-verification`은 유지한다.

---

## 알고 가야 할 제약

- 응답 위치가 서울(icn1)에서 싱가포르로 바뀐다. 요청당 약 +65ms가 늘고, 재방문자는 JS/CSS를 브라우저 캐시에서 쓴다.
- 재배포나 재시작 때마다 `.next/cache`(ISR · Data Cache)가 비워진다. 빌드 때 만들지 않은 페이지는 첫 방문 1회만 느리다 (측정값 약 1.4초).
- `image.baslimbus.info`(R2)는 현재도 한국에서 댈러스를 통해 나간다. 이전과 상관없이 이미 있는 상태다.
