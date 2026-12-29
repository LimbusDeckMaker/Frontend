import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getEgoPaginated,
  getIdentityPaginated,
  getPassivePaginated,
} from "./dictionaryPaginatedApi";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => new Response("[]"));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const getRequestedUrl = () =>
  new URL(fetchMock.mock.calls[0][0] as string, "http://localhost");

const FILTER = { keyword: ["호흡", "출혈"], etcKeyword: ["정신력 회복"] };

describe.each([
  ["identity", getIdentityPaginated],
  ["ego", getEgoPaginated],
  ["passive", getPassivePaginated],
])("%s 도감 목록 요청", (domain, getPaginated) => {
  // 도감마다 옵션 타입이 달라 공통으로 쓰는 키워드 필드만 넘긴다
  const request = (options: object) =>
    (getPaginated as (options: object) => Promise<unknown>)(options);

  it("키워드와 그 외 효과를 모두 만족하는(AND) 결과를 요청한다", async () => {
    await request(FILTER);

    const url = getRequestedUrl();
    expect(url.pathname).toBe(`/api/dictionary/paginated/new/${domain}`);
    expect(url.searchParams.getAll("keyword")).toEqual([
      "호흡",
      "출혈",
      "정신력 회복",
    ]);
    expect(url.searchParams.getAll("type")).toEqual(["and"]);
  });

  it("필터가 없어도 type=and를 보낸다", async () => {
    await request({});

    expect(getRequestedUrl().search).toBe("?type=and");
  });
});
