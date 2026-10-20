import { describe, expect, it } from "vitest";
import { formatReviewDate } from "./formatReviewDate";

describe("formatReviewDate", () => {
  it("ISO 문자열을 KST 기준 YYYY.MM.DD. 로 변환한다", () => {
    expect(formatReviewDate("2026-03-05T03:00:00.000Z")).toBe("2026.03.05.");
  });

  it("UTC 자정 직전이 KST로는 다음 날이면 다음 날짜를 쓴다", () => {
    // 2026-03-24 15:30 UTC = 2026-03-25 00:30 KST
    expect(formatReviewDate("2026-03-24T15:30:00.000Z")).toBe("2026.03.25.");
  });

  it("연말 경계도 KST 기준으로 넘어간다", () => {
    // 2025-12-31 16:00 UTC = 2026-01-01 01:00 KST
    expect(formatReviewDate("2025-12-31T16:00:00.000Z")).toBe("2026.01.01.");
  });

  it("빈 값이나 잘못된 날짜는 빈 문자열", () => {
    expect(formatReviewDate("")).toBe("");
    expect(formatReviewDate("not-a-date")).toBe("");
  });
});
