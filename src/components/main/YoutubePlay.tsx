"use client";

import { Suspense } from "react";
import { fetchYoutube } from "@/api/mainApi";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { loadYoutubeCache } from "@/utils/cacheUtils";
import YouTube from "react-youtube";
import { ErrorBoundary } from "react-error-boundary";

type YoutubeVideo = {
  videoId: string;
  // 추가 필드가 있을 경우 여기에 확장
};

const YoutubePlayerContent = () => {
  // useCacheFirstQuery로 캐시 우선 로딩 및 SWR 패턴 적용
  const {
    data: response,
    isLoading,
    error,
  } = useCacheFirstQuery<{ data: YoutubeVideo | YoutubeVideo[] } | YoutubeVideo | YoutubeVideo[]>({
    queryKey: ["youtube"],
    apiFn: fetchYoutube,
    cacheLoader: loadYoutubeCache as () => Promise<{ data: YoutubeVideo | YoutubeVideo[] } | YoutubeVideo | YoutubeVideo[] | null>,
    cachePath: "main/youtube.json",
  });

  // data 추출 (wrapper가 있을 수도, 없을 수도 있음)
  const rawData = response && typeof response === 'object' && 'data' in response 
    ? response.data 
    : response;

  // 응답 데이터 구조 검증 및 정규화
  const isValidSingle = (data: unknown): data is YoutubeVideo =>
    Boolean(data) && typeof data === "object" && "videoId" in data;

  const isValidArray = (data: unknown): data is YoutubeVideo[] =>
    Array.isArray(data) && data.length > 0 && isValidSingle(data[0]);

  let videoData: YoutubeVideo = { videoId: "HTRQgFYCXHY" }; // 기본값

  if (rawData) {
    if (isValidSingle(rawData)) {
      videoData = rawData;
    } else if (isValidArray(rawData)) {
      videoData = rawData[0];
    }
  }

  // 로딩 중이거나 에러가 있어도 캐시된 데이터로 렌더링
  if (isLoading && !rawData) {
    return <div className="flex items-center justify-center py-8 text-primary-100">로딩 중...</div>;
  }

  if (error && !rawData) {
    return <div className="flex items-center justify-center py-8 text-red-400">영상을 불러올 수 없습니다.</div>;
  }

  return (
    <>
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
      {/* API 호출 실패 시에도 캐시된 데이터로 표시 중임을 알림 */}
      {error && response && (
        <div className="text-xs text-yellow-400 mt-2 text-center">
          ⚠️ 최신 데이터를 불러올 수 없어 캐시된 데이터를 표시합니다.
        </div>
      )}
    </>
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
