export { auth as middleware } from "./src/auth";

export const config = {
  // /api/ 전체를 제외 — Route Handler에서 자체적으로 auth 처리
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
