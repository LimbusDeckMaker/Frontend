import { afterEach, describe, expect, it, vi } from "vitest";
import { buildGaBootstrapScript, trackEvent } from "./analytics";

afterEach(() => vi.unstubAllGlobals());

describe("trackEvent", () => {
  it("gtag에 이벤트 이름과 파라미터를 넘긴다", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    trackEvent("notice_open", { notice_id: "3" });
    expect(gtag).toHaveBeenCalledWith("event", "notice_open", { notice_id: "3" });
  });

  it("파라미터 없는 이벤트는 이름만 넘긴다", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    trackEvent("deck_code_copy");
    expect(gtag.mock.calls).toEqual([["event", "deck_code_copy"]]);
  });

  it("gtag가 없으면 아무것도 하지 않는다", () => {
    vi.stubGlobal("window", {});
    expect(() => trackEvent("deck_edit_start")).not.toThrow();
  });

  it("window가 없어도(서버) 오류가 없다", () => {
    expect(() => trackEvent("deck_edit_start")).not.toThrow();
  });

  it("gtag가 던져도 호출자에게 전파하지 않는다", () => {
    vi.stubGlobal("window", {
      gtag: () => {
        throw new Error("blocked");
      },
    });
    expect(() => trackEvent("deck_edit_start")).not.toThrow();
  });
});

describe("buildGaBootstrapScript", () => {
  const run = (hostname: string) => {
    const appended: { src?: string; async?: boolean }[] = [];
    const window: { dataLayer?: ArrayLike<unknown>[]; gtag?: unknown } = {};
    const document = {
      createElement: () => ({}),
      head: { appendChild: (el: { src?: string }) => appended.push(el) },
    };
    new Function("window", "document", "location", buildGaBootstrapScript("G-TEST", "example.com"))(
      window,
      document,
      { hostname }
    );
    return { window, appended };
  };

  it("운영 도메인: js, config 순서로 1회 큐에 넣고 로더를 붙인다", () => {
    const { window, appended } = run("example.com");
    const calls = window.dataLayer?.map((args) => Array.from(args));
    expect(calls?.map((call) => call[0])).toEqual(["js", "config"]);
    expect(calls?.[1][1]).toBe("G-TEST");
    expect(appended).toEqual([
      { async: true, src: "https://www.googletagmanager.com/gtag/js?id=G-TEST" },
    ]);
  });

  it("dataLayer에 배열이 아니라 arguments 객체를 넣는다", () => {
    const { window } = run("example.com");
    expect(Array.isArray(window.dataLayer?.[0])).toBe(false);
  });

  it.each(["localhost", "dev.example.com", "www.example.com", "example.com.evil.net"])(
    "%s 에서는 gtag도 로더도 만들지 않는다",
    (hostname) => {
      const { window, appended } = run(hostname);
      expect(window.gtag).toBeUndefined();
      expect(window.dataLayer).toBeUndefined();
      expect(appended).toEqual([]);
    }
  );
});
