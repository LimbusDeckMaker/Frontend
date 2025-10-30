"use client";

import { fetchNews } from "@/api/mainApi";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { loadNewsCache, loadNewsCacheSync } from "@/utils/cacheUtils";

interface News {
  id: number;
  title: string;
  content: string;
  date: string;
}

const NewsCard = () => {
  // useCacheFirstQuery로 캐시 우선 로딩 및 SWR 패턴 적용
  const {
    data: newsData,
    isLoading,
    error,
  } = useCacheFirstQuery<News[]>({
    queryKey: ["news"],
    apiFn: fetchNews,
    cacheLoader: loadNewsCache as () => Promise<News[] | null>,
    syncCacheLoader: loadNewsCacheSync as () => News[] | null,
    cachePath: "main/news.json",
  });

  // newsData는 이미 News[] 타입
  const data = newsData || [];

  return (
    <div className="w-full h-fit bg-primary-300 text-primary-100 rounded-md p-4 md:p-6 lg:p-10 flex flex-col justify-between">
      <h2 className="font-sansBold text-base md:text-xl lg:text-2xl">
        최신 소식
      </h2>
      <div className="font-body mt-4 flex flex-col justify-between flex-grow">
        {isLoading && data.length === 0 ? (
          <div className="flex items-center justify-center py-4 text-primary-200">
            로딩 중...
          </div>
        ) : error && data.length === 0 ? (
          <div className="flex items-center justify-center py-4 text-red-400">
            최신 소식을 불러올 수 없습니다.
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center py-4 text-primary-200">
            소식이 없습니다.
          </div>
        ) : (
          data.map((news: News, index: number) => (
            <div key={news.id}>
              <p className="text-xs text-primary-200">{news.date}</p>
              <div className="text-sm truncate block w-full">{news.title}</div>
              {index < data.length - 1 && index < 2 && (
                <hr className="border-t border-primary-200 my-4" />
              )}
            </div>
          ))
        )}
      </div>
      {/* API 호출 실패 시에도 캐시된 데이터로 표시 중임을 알림 */}
      {error && data.length > 0 && (
        <div className="text-xs text-yellow-400 mt-2 text-center">
          ⚠️ 최신 데이터를 불러올 수 없어 캐시된 데이터를 표시합니다.
        </div>
      )}
    </div>
  );
};

export default NewsCard;
