// next.config.ts rewrites 대상(Spring 백엔드) 해석 — 서버 전용(브라우저 번들에 넣지 않는다).
// 우선순위: BACKEND_URL → (NEXT_PUBLIC_USE_LOCAL_API=true면) 로컬 URL → null(rewrite 비활성)
const DEFAULT_LOCAL_BACKEND_URL = "http://localhost:8080";

type Env = Record<string, string | undefined>;

const normalize = (url: string | undefined): string | null => {
  const trimmed = url?.trim();
  return trimmed ? trimmed.replace(/\/+$/, "") : null;
};

export const resolveBackendUrl = (env: Env): string | null => {
  const explicit = normalize(env.BACKEND_URL);
  if (explicit) return explicit;

  if (env.NEXT_PUBLIC_USE_LOCAL_API === "true") {
    return normalize(env.NEXT_PUBLIC_LOCAL_API_URL) ?? DEFAULT_LOCAL_BACKEND_URL;
  }

  return null;
};
