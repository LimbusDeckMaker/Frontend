import { afterEach, describe, expect, it, vi } from "vitest";

const load = async () => (await import("./apiBaseUrl")).API_BASE_URL;

describe("API_BASE_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("USE_LOCAL_API=true면 로컬 URL을 쓴다", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_LOCAL_API", "true");
    vi.stubEnv("NEXT_PUBLIC_LOCAL_API_URL", "http://localhost:8080");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://prod.example");
    expect(await load()).toBe("http://localhost:8080");
  });

  it("USE_LOCAL_API=false면 기본 API URL을 쓴다", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_LOCAL_API", "false");
    vi.stubEnv("NEXT_PUBLIC_LOCAL_API_URL", "http://localhost:8080");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://prod.example");
    expect(await load()).toBe("https://prod.example");
  });

  it("플래그 미설정이면 기본 API URL을 쓴다", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_LOCAL_API", undefined);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://prod.example");
    expect(await load()).toBe("https://prod.example");
  });
});
