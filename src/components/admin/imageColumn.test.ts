import { describe, expect, it } from "vitest";
import { findColumnConflicts, getImageColumn } from "./imageColumn";

describe("getImageColumn identity", () => {
  it.each([
    ["x_gacksung_info.webp", "after_zoom_image"],
    ["x_gacksung_profile.webp", "after_profile_image"],
    ["x_gacksung.webp", "after_image"],
    ["x_normal_info.webp", "before_zoom_image"],
    ["x_normal.webp", "before_image"],
    ["X_GACKSUNG.WEBP", "after_image"],
    ["x_normal_profile.webp", "before_image"],
  ])("%s → %s", (file, column) => {
    expect(getImageColumn("identity", file)).toBe(column);
  });

  it("규칙 불일치/빈 문자열은 null", () => {
    expect(getImageColumn("identity", "random.webp")).toBeNull();
    expect(getImageColumn("identity", "")).toBeNull();
  });
});

describe("getImageColumn ego", () => {
  it.each([
    ["x_e_cg.webp", "cor_image"],
    ["x_profile.webp", "zoom_image"],
    ["x_cg.webp", "image"],
  ])("%s → %s", (file, column) => {
    expect(getImageColumn("ego", file)).toBe(column);
  });

  it("_e_cg.webp가 cg보다 우선", () => {
    expect(getImageColumn("ego", "a_e_cg.webp")).toBe("cor_image");
  });

  it("_e_cg.png는 cor_image 아님(→ cg 규칙)", () => {
    expect(getImageColumn("ego", "a_e_cg.png")).toBe("image");
  });

  it("규칙 불일치는 null", () => {
    expect(getImageColumn("ego", "random.webp")).toBeNull();
  });
});

describe("findColumnConflicts", () => {
  it("같은 컬럼 2개 이상 → 충돌", () => {
    expect(
      findColumnConflicts("identity", ["a_normal.webp", "b_normal.webp", "c_gacksung.webp"]),
    ).toEqual({ before_image: ["a_normal.webp", "b_normal.webp"] });
  });

  it("충돌 없음/규칙 불일치 무시", () => {
    expect(findColumnConflicts("ego", ["a_cg.webp", "zzz.webp"])).toEqual({});
  });
});
