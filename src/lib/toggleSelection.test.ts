import { describe, expect, it } from "vitest";
import { toggleSelection } from "@/lib/toggleSelection";

const ALL = ["1", "2", "3", "4"];

describe("toggleSelection", () => {
  it("빈 선택에 추가", () => {
    expect(toggleSelection(ALL, [], "3")).toEqual(["3"]);
  });

  it("선택 순서와 무관하게 버튼 목록 순서 유지", () => {
    expect(toggleSelection(ALL, ["3"], "1")).toEqual(["1", "3"]);
  });

  it("이미 선택된 값은 해제", () => {
    expect(toggleSelection(ALL, ["1", "3"], "3")).toEqual(["1"]);
  });

  it("마지막 하나 해제 시 빈 배열", () => {
    expect(toggleSelection(ALL, ["2"], "2")).toEqual([]);
  });
});
