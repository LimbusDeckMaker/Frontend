import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDwellTrigger, isSectionExposed } from "./sectionView";

describe("isSectionExposed", () => {
  it("영역의 절반 이상이 보이면 노출", () => {
    expect(isSectionExposed(100, 200, 800)).toBe(true);
    expect(isSectionExposed(99, 200, 800)).toBe(false);
  });

  it("화면보다 긴 영역은 화면의 절반 이상이면 노출", () => {
    expect(isSectionExposed(400, 3000, 800)).toBe(true);
    expect(isSectionExposed(399, 3000, 800)).toBe(false);
  });

  it("높이가 0이거나 안 보이면 노출이 아니다", () => {
    expect(isSectionExposed(0, 0, 800)).toBe(false);
    expect(isSectionExposed(0, 200, 800)).toBe(false);
    expect(isSectionExposed(10, 200, 0)).toBe(false);
  });
});

describe("createDwellTrigger", () => {
  const onDwell = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    onDwell.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it("1초 연속이면 1회만", () => {
    const trigger = createDwellTrigger(onDwell, 1000);
    trigger.setActive(true);
    vi.advanceTimersByTime(999);
    expect(onDwell).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    trigger.setActive(false);
    trigger.setActive(true);
    vi.advanceTimersByTime(5000);
    expect(onDwell).toHaveBeenCalledTimes(1);
  });

  it("중간에 끊기면 처음부터 다시 센다", () => {
    const trigger = createDwellTrigger(onDwell, 1000);
    trigger.setActive(true);
    vi.advanceTimersByTime(800);
    trigger.setActive(false);
    trigger.setActive(true);
    vi.advanceTimersByTime(800);
    expect(onDwell).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(onDwell).toHaveBeenCalledTimes(1);
  });

  it("active를 반복해 알려도 타이머를 늘리지 않는다", () => {
    const trigger = createDwellTrigger(onDwell, 1000);
    trigger.setActive(true);
    vi.advanceTimersByTime(600);
    trigger.setActive(true);
    vi.advanceTimersByTime(400);
    expect(onDwell).toHaveBeenCalledTimes(1);
  });
});
