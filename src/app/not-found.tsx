import ErrorPage from "@/components/error/ErrorPage";

export default function NotFound() {
  return (
    <ErrorPage
      kind="404"
      mainText={"찾고 있는 페이지 또는 주소에서 문제가 발생했습니다.\n 주소를 확인하거나 메인으로 이동해 주세요."}
    />
  );
}
