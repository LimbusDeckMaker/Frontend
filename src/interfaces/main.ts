/** GET /board/notice 응답 아이템 */
export interface Notice {
  id: number;
  title: string;
  content: string;
  date: string;
}

/** 메인 배너 영상 설정 (MainCarousel MAIN_BANNER_VIDEO) */
export interface YoutubeVideo {
  videoId: string;
  /** 배너별 재생 구간 경계(초, 문자열) — 배너 i는 videoTime[i] ~ videoTime[i+1], 마지막은 영상 끝까지 */
  videoTime?: string[];
}
