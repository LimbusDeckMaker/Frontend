import { describe, expect, it } from "vitest";
import { buildBannerVideoSegments } from "./bannerVideo";

describe("buildBannerVideoSegments", () => {
  it("videoTime 경계로 배너마다 구간을 나누고 마지막 배너는 영상 끝까지 재생한다", () => {
    const segments = buildBannerVideoSegments(
      { videoId: "abc", videoTime: ["0", "90", "157", "245"] },
      4
    );
    expect(segments).toEqual([
      { videoId: "abc", videoStart: 0, videoEnd: 90 },
      { videoId: "abc", videoStart: 90, videoEnd: 157 },
      { videoId: "abc", videoStart: 157, videoEnd: 245 },
      { videoId: "abc", videoStart: 245, videoEnd: undefined },
    ]);
  });

  it("배열 응답이면 첫 영상만 사용한다", () => {
    const segments = buildBannerVideoSegments(
      [
        { videoId: "first", videoTime: ["0", "30"] },
        { videoId: "second", videoTime: ["0"] },
      ],
      2
    );
    expect(segments.map((s) => s?.videoId)).toEqual(["first", "first"]);
  });

  it("응답이 없거나 videoId가 비면 모든 배너가 영상 없음", () => {
    expect(buildBannerVideoSegments(undefined, 2)).toEqual([undefined, undefined]);
    expect(buildBannerVideoSegments([], 1)).toEqual([undefined]);
    expect(buildBannerVideoSegments({ videoId: "" }, 1)).toEqual([undefined]);
  });

  it("videoTime이 없으면 첫 배너만 영상 전체를 재생한다", () => {
    expect(buildBannerVideoSegments({ videoId: "abc" }, 2)).toEqual([
      { videoId: "abc", videoStart: 0, videoEnd: undefined },
      undefined,
    ]);
    expect(buildBannerVideoSegments({ videoId: "abc", videoTime: [] }, 1)).toEqual([
      { videoId: "abc", videoStart: 0, videoEnd: undefined },
    ]);
  });

  it("videoTime 개수가 배너보다 적으면 남는 배너는 영상 없음", () => {
    expect(
      buildBannerVideoSegments({ videoId: "abc", videoTime: ["0", "60"] }, 3)
    ).toEqual([
      { videoId: "abc", videoStart: 0, videoEnd: 60 },
      { videoId: "abc", videoStart: 60, videoEnd: undefined },
      undefined,
    ]);
  });

  it("videoTime이 배너보다 많으면 마지막 배너도 다음 경계에서 끝난다", () => {
    expect(
      buildBannerVideoSegments({ videoId: "abc", videoTime: ["0", "90", "157"] }, 2)
    ).toEqual([
      { videoId: "abc", videoStart: 0, videoEnd: 90 },
      { videoId: "abc", videoStart: 90, videoEnd: 157 },
    ]);
  });

  it("숫자가 아닌 시작값은 해당 배너 영상 없음, 잘못된 끝값은 영상 끝까지로 처리한다", () => {
    expect(
      buildBannerVideoSegments({ videoId: "abc", videoTime: ["x", "30", "oops"] }, 3)
    ).toEqual([
      undefined,
      { videoId: "abc", videoStart: 30, videoEnd: undefined },
      undefined,
    ]);
  });

  it("끝값이 시작값 이하이면 영상 끝까지 재생한다", () => {
    expect(
      buildBannerVideoSegments({ videoId: "abc", videoTime: ["90", "30"] }, 1)
    ).toEqual([{ videoId: "abc", videoStart: 90, videoEnd: undefined }]);
  });

  it("소수·공백이 섞인 값은 정수 초로 내림 처리한다", () => {
    expect(
      buildBannerVideoSegments({ videoId: "abc", videoTime: [" 0 ", "12.9"] }, 1)
    ).toEqual([{ videoId: "abc", videoStart: 0, videoEnd: 12 }]);
  });
});
