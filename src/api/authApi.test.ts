import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./fetchClient";
import { getMe, logout, LOGIN_PATH } from "./authApi";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LOGIN_PATH", () => {
  it("백엔드 Discord OAuth2 시작 경로(동일 출처 상대 경로)다", () => {
    expect(LOGIN_PATH).toBe("/oauth2/authorization/discord");
  });
});

describe("getMe", () => {
  it("로그인 상태면 사용자 정보를 반환한다", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: "123",
        username: "단테",
        avatarUrl: "https://cdn.discordapp.com/a.png",
        decorationUrl: null,
      })
    );

    await expect(getMe()).resolves.toEqual({
      id: "123",
      username: "단테",
      avatar: "https://cdn.discordapp.com/a.png",
      decorationUrl: null,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/auth/me",
      expect.objectContaining({ method: "GET", cache: "no-store" })
    );
  });

  it("누락된 선택 필드는 null로 채운다", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "1", username: "u" }));

    await expect(getMe()).resolves.toEqual({
      id: "1",
      username: "u",
      avatar: null,
      decorationUrl: null,
    });
  });

  it("401이면 null (비로그인)", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 401 }));
    await expect(getMe()).resolves.toBeNull();
  });

  it("403은 비로그인이 아니므로 ApiError로 던진다", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 403 }));
    await expect(getMe()).rejects.toMatchObject({
      name: "ApiError",
      status: 403,
    });
  });

  it("401 에러 본문(code/message/status)이 있어도 null", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { code: "NOT_LOGIN_USER", message: "로그인이 필요합니다.", status: 401 },
        401
      )
    );
    await expect(getMe()).resolves.toBeNull();
  });

  it("빈 응답 바디면 null", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 200 }));
    await expect(getMe()).resolves.toBeNull();
  });

  it("id가 없는 이상 응답이면 null", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ username: "u" }));
    await expect(getMe()).resolves.toBeNull();
  });

  it("5xx는 ApiError로 던진다", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    await expect(getMe()).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
    });
    await expect(getMe()).rejects.toBeInstanceOf(ApiError);
  });

  it("네트워크 실패는 그대로 던진다 (비로그인으로 오인하지 않음)", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(getMe()).rejects.toThrow("Failed to fetch");
  });
});

describe("logout", () => {
  it("POST /auth/logout 을 호출한다", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(logout()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      "/auth/logout",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("실패 응답이면 ApiError로 던진다", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    await expect(logout()).rejects.toBeInstanceOf(ApiError);
  });
});
