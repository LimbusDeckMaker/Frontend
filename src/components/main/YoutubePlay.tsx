"use client";

import { Suspense } from "react";
import { getYoutube } from "@/api/mainApi";
import YouTube from "react-youtube";
import { ErrorBoundary } from "react-error-boundary";
import { useQuery } from "@tanstack/react-query";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";
import type { YoutubeVideo } from "@/interfaces/main";

const DEFAULT_VIDEO: YoutubeVideo = { videoId: "HTRQgFYCXHY" };

const selectVideo = (response: unknown): YoutubeVideo => {
  const isValidSingle = (data: unknown): data is YoutubeVideo =>
    !!data && typeof data === "object" && "videoId" in data;

  const isValidArray = (data: unknown): data is YoutubeVideo[] =>
    Array.isArray(data) && data.length > 0 && isValidSingle(data[0]);

  if (isValidSingle(response)) return response;
  if (isValidArray(response)) return response[0];

  console.warn("Unexpected API response structure:", response);
  return DEFAULT_VIDEO;
};

const YoutubePlayerContent = () => {
  const { data: videoData = DEFAULT_VIDEO } = useQuery({
    queryKey: MAIN_KEYS.youtube,
    queryFn: getYoutube,
    select: selectVideo,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  return (
    <YouTube
      videoId={videoData.videoId}
      className="aspect-video"
      opts={{
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 0,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
        },
      }}
    />
  );
};

// Error Boundary로 감싼 최종 컴포넌트
const YoutubePlay = () => (
  <ErrorBoundary fallback={<div>영상을 불러올 수 없습니다.</div>}>
    <Suspense fallback={<div>로딩 중...</div>}>
      <YoutubePlayerContent />
    </Suspense>
  </ErrorBoundary>
);

export default YoutubePlay;

