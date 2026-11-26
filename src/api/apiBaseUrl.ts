// NEXT_PUBLIC_USE_LOCAL_API=true면 로컬 백엔드(NEXT_PUBLIC_LOCAL_API_URL), 아니면 .env의 NEXT_PUBLIC_API_URL
export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_USE_LOCAL_API === "true"
    ? process.env.NEXT_PUBLIC_LOCAL_API_URL
    : process.env.NEXT_PUBLIC_API_URL) ?? "";
