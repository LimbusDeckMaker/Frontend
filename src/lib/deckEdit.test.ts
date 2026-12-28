import { describe, expect, it } from "vitest";
import { isDeckCardChanged } from "./deckEdit";

const card = { identityId: 1, egoIds: [5, 9], useCase: "편성" };

describe("isDeckCardChanged", () => {
  it("그대로 닫으면 변경 아님 (에고 순서 무시)", () => {
    expect(isDeckCardChanged(card, { ...card, egoIds: [9, 5] })).toBe(false);
  });

  it("인격, 에고, 편성 구분이 바뀌면 변경", () => {
    expect(isDeckCardChanged(card, { ...card, identityId: 2 })).toBe(true);
    expect(isDeckCardChanged(card, { ...card, egoIds: [5] })).toBe(true);
    expect(isDeckCardChanged(card, { ...card, egoIds: [5, 10] })).toBe(true);
    expect(isDeckCardChanged(card, { ...card, useCase: null })).toBe(true);
  });

  it("연 시점의 선택을 모르면 변경 아님", () => {
    expect(isDeckCardChanged(null, card)).toBe(false);
  });
});
