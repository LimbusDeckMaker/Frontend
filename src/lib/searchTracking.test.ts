import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSearchTracker, getSearchResult, normalizeSearchTerm } from "./searchTracking";

describe("normalizeSearchTerm", () => {
  it("앞뒤 공백을 지우고 100자로 자른다", () => {
    expect(normalizeSearchTerm("  파우스트 ")).toBe("파우스트");
    expect(normalizeSearchTerm("가".repeat(101))).toHaveLength(100);
    expect(normalizeSearchTerm("   ")).toBe("");
  });

  it("서로게이트 쌍을 반으로 자르지 않는다", () => {
    expect(Array.from(normalizeSearchTerm("😀".repeat(101)))).toHaveLength(100);
  });
});

describe("getSearchResult", () => {
  const base = {
    resultCount: 0,
    loadedCount: 0,
    isSuccess: true,
    hasNextPage: false,
    errorStatus: undefined,
    isNotFoundEmpty: false,
  };

  it("1개라도 보이면 yes (다음 페이지가 남아도)", () => {
    expect(getSearchResult({ ...base, resultCount: 1, hasNextPage: true })).toBe("yes");
  });

  it("마지막 페이지까지 불러와 0개면 no", () => {
    expect(getSearchResult(base)).toBe("no");
  });

  it("로딩 중이거나 다음 페이지가 남으면 미확정", () => {
    expect(getSearchResult({ ...base, isSuccess: false })).toBeNull();
    expect(getSearchResult({ ...base, hasNextPage: true })).toBeNull();
  });

  it("패시브 첫 응답 404는 no", () => {
    expect(getSearchResult({ ...base, isSuccess: false, errorStatus: 404, isNotFoundEmpty: true })).toBe("no");
  });

  it("그 밖의 오류는 no가 아니다", () => {
    const failed = { ...base, isSuccess: false };
    expect(getSearchResult({ ...failed, errorStatus: 500, isNotFoundEmpty: true })).toBeNull();
    expect(getSearchResult({ ...failed, errorStatus: 404 })).toBeNull();
    // 네트워크 오류는 status가 없다
    expect(getSearchResult({ ...failed, isNotFoundEmpty: true })).toBeNull();
    // 받은 목록이 있는 상태의 다음 페이지 404는 '결과 없음'으로 단정하지 않는다
    expect(getSearchResult({ ...failed, loadedCount: 8, errorStatus: 404, isNotFoundEmpty: true })).toBeNull();
  });
});

describe("createSearchTracker", () => {
  const send = vi.fn();
  const setup = () => createSearchTracker(send);
  const sent = () => send.mock.calls.map(([term, result]) => [term, result]);

  beforeEach(() => {
    vi.useFakeTimers();
    send.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it("입력을 멈추고 1초 뒤 1회", () => {
    const tracker = setup();
    tracker.setResult("yes");
    tracker.input("파");
    vi.advanceTimersByTime(500);
    tracker.input("파우");
    vi.advanceTimersByTime(999);
    expect(sent()).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(sent()).toEqual([["파우", "yes"]]);
  });

  it("빈 값과 직전과 같은 검색어는 보내지 않는다", () => {
    const tracker = setup();
    tracker.setResult("yes");
    tracker.input("   ");
    vi.advanceTimersByTime(2000);
    tracker.input("이상");
    vi.advanceTimersByTime(1000);
    tracker.input("");
    tracker.input("이상 ");
    vi.advanceTimersByTime(1000);
    expect(sent()).toEqual([["이상", "yes"]]);
  });

  it("조합 중에는 보내지 않고 조합이 끝나면 바로 보낸다", () => {
    const tracker = setup();
    tracker.setResult("yes");
    tracker.compositionStart();
    tracker.input("트");
    vi.advanceTimersByTime(5000);
    expect(sent()).toEqual([]);
    tracker.compositionEnd();
    expect(sent()).toEqual([["트", "yes"]]);
  });

  it("조합이 1초 전에 끝나면 타이머를 기다린다", () => {
    const tracker = setup();
    tracker.setResult("yes");
    tracker.compositionStart();
    tracker.input("트");
    tracker.compositionEnd();
    expect(sent()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(sent()).toEqual([["트", "yes"]]);
  });

  it("미확정이면 확정될 때 보낸다", () => {
    const tracker = setup();
    tracker.input("료슈");
    vi.advanceTimersByTime(1000);
    expect(sent()).toEqual([]);
    tracker.setResult("no");
    tracker.setResult("no");
    expect(sent()).toEqual([["료슈", "no"]]);
  });

  it("확정 전에 검색어를 바꾸면 이전 것은 unknown", () => {
    const tracker = setup();
    tracker.input("료슈");
    vi.advanceTimersByTime(1000);
    tracker.input("홍루");
    expect(sent()).toEqual([["료슈", "unknown"]]);
  });

  it("확정 전에 떠나면 unknown, 1초가 안 된 입력은 버린다", () => {
    const tracker = setup();
    tracker.input("료슈");
    vi.advanceTimersByTime(1000);
    tracker.leave();
    tracker.input("홍루");
    vi.advanceTimersByTime(500);
    tracker.leave();
    vi.advanceTimersByTime(5000);
    expect(sent()).toEqual([["료슈", "unknown"]]);
  });

  it("조합 때문에 대기 중인 검색은 떠날 때 판정값으로 보낸다", () => {
    const tracker = setup();
    tracker.setResult("yes");
    tracker.compositionStart();
    tracker.input("트");
    vi.advanceTimersByTime(1000);
    tracker.leave();
    expect(sent()).toEqual([["트", "yes"]]);
  });

  it("검색어를 입력한 화면 주소를 함께 넘긴다", () => {
    let url = "https://example.com/identity";
    const tracker = createSearchTracker(send, () => url);
    tracker.input("료슈");
    vi.advanceTimersByTime(1000);
    url = "https://example.com/ego";
    tracker.leave();
    expect(send).toHaveBeenCalledWith("료슈", "unknown", "https://example.com/identity");
  });

  describe("select (카드 선택)", () => {
    it("1초 전에 누르면 yes로 바로 보내고 다시 보내지 않는다", () => {
      const tracker = setup();
      tracker.input("료슈");
      tracker.select();
      vi.advanceTimersByTime(5000);
      tracker.setResult("yes");
      tracker.leave();
      expect(sent()).toEqual([["료슈", "yes"]]);
    });

    it("판정을 기다리던 검색어는 yes로 보낸다", () => {
      const tracker = setup();
      tracker.input("료슈");
      vi.advanceTimersByTime(1000);
      tracker.select();
      tracker.leave();
      expect(sent()).toEqual([["료슈", "yes"]]);
    });

    it("한글 조합 중에 눌러도 보낸다", () => {
      const tracker = setup();
      tracker.compositionStart();
      tracker.input("료");
      tracker.select();
      tracker.compositionEnd();
      expect(sent()).toEqual([["료", "yes"]]);
    });

    it("이미 보낸 검색어는 다시 보내지 않는다", () => {
      const tracker = setup();
      tracker.setResult("yes");
      tracker.input("료슈");
      vi.advanceTimersByTime(1000);
      tracker.select();
      tracker.input("료슈 ");
      tracker.select();
      expect(sent()).toEqual([["료슈", "yes"]]);
    });

    it("검색어가 없거나 지웠으면 보내지 않는다", () => {
      const tracker = setup();
      tracker.select();
      tracker.input("료슈");
      tracker.input("");
      tracker.select();
      expect(send).not.toHaveBeenCalled();
    });

    it("다음 검색어의 판정값을 yes로 바꾸지 않는다", () => {
      const tracker = setup();
      tracker.input("료슈");
      tracker.select();
      tracker.input("zzz");
      vi.advanceTimersByTime(1000);
      tracker.leave();
      expect(sent()).toEqual([
        ["료슈", "yes"],
        ["zzz", "unknown"],
      ]);
    });
  });
});
