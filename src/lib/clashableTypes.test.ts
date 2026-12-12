import { describe, expect, it } from "vitest";
import {
  getSelectedAttackTypes,
  setClashable,
  toggleAttackType,
} from "./clashableTypes";

const state = (
  override: Partial<{ clashable: boolean; types: string[]; clashableTypes: string[] }> = {}
) => ({ clashable: false, types: [], clashableTypes: [], ...override });

describe("toggleAttackType", () => {
  it("합가능 해제 상태에서는 방어도 types에 토글", () => {
    expect(toggleAttackType(state(), "방어")).toEqual(state({ types: ["방어"] }));
  });

  it("합가능 상태에서 방어·반격은 clashableTypes(guard·counter)에 토글", () => {
    const on = toggleAttackType(state({ clashable: true }), "방어");
    expect(on).toEqual(state({ clashable: true, clashableTypes: ["guard"] }));
    expect(toggleAttackType(on, "반격").clashableTypes).toEqual(["guard", "counter"]);
    expect(toggleAttackType(on, "방어").clashableTypes).toEqual([]);
  });

  it("합가능 상태에서도 참격 등 다른 유형은 types에 토글", () => {
    expect(
      toggleAttackType(state({ clashable: true }), "참격")
    ).toEqual(state({ clashable: true, types: ["참격"] }));
  });
});

describe("setClashable", () => {
  it("켜면 방어·반격 선택을 해제한다 (아이콘이 바뀌므로 다시 클릭해서 적용)", () => {
    expect(
      setClashable(state({ types: ["참격", "방어", "반격"] }), true)
    ).toEqual(state({ clashable: true, types: ["참격"] }));
  });

  it("켜도 clashableTypes는 비어 있어 서버에 합가능 필터를 보내지 않는다", () => {
    expect(setClashable(state({ types: ["방어"] }), true).clashableTypes).toEqual(
      []
    );
  });

  it("끄면 clashableTypes를 비우고 types로 되돌리지 않는다", () => {
    expect(
      setClashable(
        state({ clashable: true, types: ["참격"], clashableTypes: ["counter"] }),
        false
      )
    ).toEqual(state({ types: ["참격"] }));
  });

  it("같은 값으로 설정하면 그대로", () => {
    const s = state({ types: ["참격"] });
    expect(setClashable(s, false)).toBe(s);
  });
});

describe("getSelectedAttackTypes", () => {
  it("해제 상태는 types 그대로", () => {
    expect(getSelectedAttackTypes(state({ types: ["참격"] }))).toEqual(["참격"]);
  });

  it("합가능 상태는 clashableTypes를 방어·반격 아이콘 선택으로 환산", () => {
    expect(
      getSelectedAttackTypes(
        state({ clashable: true, types: ["참격"], clashableTypes: ["guard", "counter"] })
      )
    ).toEqual(["참격", "방어", "반격"]);
  });
});
