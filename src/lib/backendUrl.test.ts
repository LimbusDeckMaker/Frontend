import { describe, expect, it } from "vitest";
import { resolveBackendUrl } from "./backendUrl";

describe("resolveBackendUrl", () => {
  it("BACKEND_URL이 있으면 그 값을 쓴다", () => {
    expect(resolveBackendUrl({ BACKEND_URL: "https://api.example" })).toBe(
      "https://api.example"
    );
  });

  it("끝의 슬래시를 제거한다", () => {
    expect(resolveBackendUrl({ BACKEND_URL: "https://api.example//" })).toBe(
      "https://api.example"
    );
  });

  it("BACKEND_URL이 로컬 플래그보다 우선한다", () => {
    expect(
      resolveBackendUrl({
        BACKEND_URL: "https://api.example",
        NEXT_PUBLIC_USE_LOCAL_API: "true",
        NEXT_PUBLIC_LOCAL_API_URL: "http://localhost:9999",
      })
    ).toBe("https://api.example");
  });

  it("BACKEND_URL이 없고 USE_LOCAL_API=true면 로컬 URL을 쓴다", () => {
    expect(
      resolveBackendUrl({
        NEXT_PUBLIC_USE_LOCAL_API: "true",
        NEXT_PUBLIC_LOCAL_API_URL: "http://localhost:9999",
      })
    ).toBe("http://localhost:9999");
  });

  it("USE_LOCAL_API=true인데 로컬 URL이 없으면 localhost:8080을 쓴다", () => {
    expect(resolveBackendUrl({ NEXT_PUBLIC_USE_LOCAL_API: "true" })).toBe(
      "http://localhost:8080"
    );
  });

  it("빈 문자열 BACKEND_URL은 미설정으로 취급한다", () => {
    expect(
      resolveBackendUrl({
        BACKEND_URL: "  ",
        NEXT_PUBLIC_USE_LOCAL_API: "true",
      })
    ).toBe("http://localhost:8080");
  });

  it("아무 설정도 없으면 null (rewrite 비활성)", () => {
    expect(resolveBackendUrl({})).toBeNull();
  });

  it("USE_LOCAL_API가 true가 아니면 로컬로 가지 않는다", () => {
    expect(
      resolveBackendUrl({
        NEXT_PUBLIC_USE_LOCAL_API: "false",
        NEXT_PUBLIC_LOCAL_API_URL: "http://localhost:8080",
      })
    ).toBeNull();
  });
});
