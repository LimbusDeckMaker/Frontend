import { describe, expect, it } from "vitest";
import {
  buildTierBody,
  formatFolderSummary,
  latestCodeBySinner,
} from "./adminApi";

describe("latestCodeBySinner", () => {
  const img = (code: number) => `https://cdn/x/Identity/y/${code}_normal.webp?v=1`;

  it("이미지 번호의 수감자별 최댓값, 수감자 번호순", () => {
    expect(
      latestCodeBySinner([
        { character: "싱클레어", image: img(11018) },
        { character: "이스마엘", image: img(10801) },
        { character: "싱클레어", image: img(11017) },
        { character: "이스마엘", image: img(10805) },
      ]),
    ).toEqual([
      { character: "이스마엘", code: 10805 },
      { character: "싱클레어", code: 11018 },
    ]);
  });

  it("번호 없는 이미지·null은 무시, 빈 목록은 빈 배열", () => {
    expect(
      latestCodeBySinner([
        { character: "A", image: null },
        { character: "A", image: "https://cdn/none.webp" },
      ]),
    ).toEqual([]);
    expect(latestCodeBySinner([])).toEqual([]);
  });
});

describe("buildTierBody", () => {
  const input = { season: " S7 ", identityId: "10101", grade: " S " };

  it("reroll은 grade 포함", () => {
    expect(buildTierBody("reroll", input)).toEqual({
      season: "S7",
      tierIdentityRequestList: [{ identityId: 10101, grade: "S" }],
    });
  });

  it("keyword는 grade 제외", () => {
    expect(buildTierBody("keyword", input).tierIdentityRequestList[0]).toEqual({
      identityId: 10101,
    });
  });
});

describe("formatFolderSummary", () => {
  it("생성/기존 개수를 문장으로", () => {
    expect(formatFolderSummary({ created: 2, existing: 0, failed: [] })).toBe(
      "이미지 폴더 생성 2개, 기존 0개",
    );
  });
});
