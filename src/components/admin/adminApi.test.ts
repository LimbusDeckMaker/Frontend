import { describe, expect, it } from "vitest";
import { formatFolderSummary } from "./adminApi";

describe("formatFolderSummary", () => {
  it("생성/기존 개수를 문장으로", () => {
    expect(formatFolderSummary({ created: 2, existing: 0, failed: [] })).toBe(
      "이미지 폴더 생성 2개, 기존 0개",
    );
  });
});
