import { fetchClient } from "./fetchClient";
import type { Notice, YoutubeVideo } from "@/interfaces/main";

export const getNotice = (): Promise<Notice[]> =>
  fetchClient.get<Notice[]>("/board/notice", { cache: "no-store" });

export const getYoutube = (): Promise<YoutubeVideo | YoutubeVideo[]> =>
  fetchClient.get<YoutubeVideo | YoutubeVideo[]>("/main/youtube", {
    cache: "no-store",
  });
