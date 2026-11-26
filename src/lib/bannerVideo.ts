import type { YoutubeVideo } from "@/interfaces/main";

/** 배너 한 장에 붙는 영상 구간 (BannerData의 video* 필드와 동일 이름) */
export interface BannerVideoSegment {
  videoId: string;
  /** 구간 시작(초, 정수) */
  videoStart: number;
  /** 구간 끝(초, 정수) — 없으면 영상 끝까지 */
  videoEnd: number | undefined;
}

/** "90" / " 12.9 " → 90 / 12. 숫자가 아니거나 음수면 undefined */
const toSeconds = (value: string | undefined): number | undefined => {
  if (value === undefined) return undefined;
  const sec = Math.floor(Number(value.trim()));
  return value.trim() !== "" && Number.isFinite(sec) && sec >= 0 ? sec : undefined;
};

/**
 * 배너 영상 설정(videoId + videoTime) → 배너 index별 영상 구간.
 * - 배너 i는 videoTime[i] ~ videoTime[i+1] 구간 재생, 다음 경계가 없으면 영상 끝까지.
 * - videoTime이 없거나 비면 첫 배너만 영상 전체 재생.
 * - 구간 시작값이 없거나 숫자가 아니면 그 배너는 영상 없음(undefined → 이미지만).
 * - 설정이 없거나 videoId가 비면 전부 영상 없음.
 */
export function buildBannerVideoSegments(
  response: YoutubeVideo | YoutubeVideo[] | undefined,
  bannerCount: number
): (BannerVideoSegment | undefined)[] {
  const video = Array.isArray(response) ? response[0] : response;
  const videoId = video?.videoId?.trim();
  if (!videoId) return Array.from({ length: bannerCount }, () => undefined);

  const times = video?.videoTime?.length ? video.videoTime : ["0"];

  return Array.from({ length: bannerCount }, (_, i) => {
    const videoStart = toSeconds(times[i]);
    if (videoStart === undefined) return undefined;
    const end = toSeconds(times[i + 1]);
    return {
      videoId,
      videoStart,
      videoEnd: end !== undefined && end > videoStart ? end : undefined,
    };
  });
}
