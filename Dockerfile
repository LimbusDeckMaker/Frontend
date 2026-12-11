# ---- 의존성 설치 ----
FROM node:22-alpine AS deps
WORKDIR /app

# Alpine glibc 호환 레이어 (네이티브 바인딩 대응)
RUN apk add --no-cache libc6-compat

# puppeteer Chromium 자동 다운로드 방지
ENV PUPPETEER_SKIP_DOWNLOAD=1

COPY package*.json ./
RUN npm ci

# ---- 빌드 ----
FROM node:22-alpine AS builder
WORKDIR /app

# Railway가 build args로 전달하는 퍼블릭 환경변수 (빌드 시 번들에 인라인)
ARG NEXT_PUBLIC_CDN_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_ENV
ENV NEXT_PUBLIC_CDN_URL=$NEXT_PUBLIC_CDN_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV
# 백엔드 프록시(rewrites) 대상 — 서버 전용. rewrites는 빌드 시점에 확정되므로 build arg로 받아야 한다.
ARG BACKEND_URL
ENV BACKEND_URL=$BACKEND_URL
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# ---- 런타임 ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

# standalone 결과물 복사
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000

# Railway가 PORT 환경변수를 주입 — server.js가 자동으로 읽음
CMD ["node", "server.js"]
