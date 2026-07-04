/** GET /board/notice 응답 아이템 */
export interface Notice {
  id: number;
  title: string;
  content: string;
  date: string;
}

/** GET /main/youtube 응답 아이템 */
export interface YoutubeVideo {
  videoId: string;
}
