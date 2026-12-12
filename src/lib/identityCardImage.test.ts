import { describe, expect, it } from "vitest";
import { getIdentityCardImage } from "./identityCardImage";

const images = {
  afterZoom: "after-zoom",
  beforeZoom: "before-zoom",
  before: "before",
  after: "after",
};

describe("getIdentityCardImage", () => {
  it("3동기화 일러스트 OFF는 beforeZoomImage 우선", () => {
    expect(getIdentityCardImage({ ...images, isSync3Illust: false })).toBe(
      "before-zoom"
    );
  });

  it("ON이면 afterZoomImage로 교체", () => {
    expect(getIdentityCardImage({ ...images, isSync3Illust: true })).toBe(
      "after-zoom"
    );
  });

  it("ON이어도 afterZoomImage가 null이면 기존 fallback 체인 유지", () => {
    expect(
      getIdentityCardImage({ ...images, afterZoom: null, isSync3Illust: true })
    ).toBe("before-zoom");
  });

  it("OFF에서 beforeZoomImage가 없으면 beforeImage → afterImage", () => {
    expect(
      getIdentityCardImage({ ...images, beforeZoom: null, isSync3Illust: false })
    ).toBe("before");
    expect(
      getIdentityCardImage({
        ...images,
        beforeZoom: undefined,
        before: "",
        isSync3Illust: false,
      })
    ).toBe("after");
  });

  it("ON, afterZoom·beforeZoom 모두 없으면 beforeImage", () => {
    expect(
      getIdentityCardImage({
        ...images,
        afterZoom: null,
        beforeZoom: null,
        isSync3Illust: true,
      })
    ).toBe("before");
  });
});
