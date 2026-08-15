"use client";

import ErrorPage from "@/components/error/ErrorPage";

export default function Error() {
  return (
    <ErrorPage
      kind="error"
      mainText={"서버 또는 메피스토펠리스에 큰 문제가 발생했습니다.\n 새로고침을 하거나 잠시 후 다시 접속해 주세요."}
    />
  );
}
