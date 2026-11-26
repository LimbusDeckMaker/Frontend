import { fetchClient } from "./fetchClient";
import type { Notice } from "@/interfaces/main";

export const getNotice = (): Promise<Notice[]> =>
  fetchClient.get<Notice[]>("/board/notice", { cache: "no-store" });
