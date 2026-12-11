// 미설정이면 prod로 간주 — 변수 누락 시 운영에서 admin이 열리지 않도록.
export const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? "prod";
export const IS_ADMIN_ENABLED = APP_ENV === "local" || APP_ENV === "dev";
