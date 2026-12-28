"use client";

import React, { useState, useMemo } from "react";
import DictionaryListHeader from "../DictionaryListHeader";
import { useSearchTracking } from "@/hooks/useSearchTracking";
import { getEgoPaginated } from "@/api/dictionaryPaginatedApi";
import { hasActiveEgoFilter, useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { useDictionaryInfiniteList } from "@/hooks/useDictionaryInfiniteList";
import EgoThumbnailCard from "./EgoThumbnailCard";
import EgoThumbnailCardSkeleton from "./EgoThumbnailCardSkeleton";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import ErrorMessage from "@/ui/ErrorMessage";
import { pickMainKeywords } from "@/lib/mainKeyword";
import { trackEvent } from "@/lib/analytics";
import { getListState } from "@/lib/detailTracking";
import EgoFilterPanel from "./EgoFilterPanel";
import type { EgoData, EgoOptions } from "@/interfaces/ego";

const PAGE_SIZE = 15;
const SKELETON_COUNT = 10;

const TopTitleAndThumnailList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const options = useEgoFilterStore((state) => state.options);
  const {
    items: data,
    isLoadingMore: isPending,
    error,
    sentinelRef,
    isSuccess,
    hasNextPage,
  } = useDictionaryInfiniteList<EgoData, EgoOptions>({
    domain: "ego",
    options,
    pageSize: PAGE_SIZE,
    fetchPage: getEgoPaginated,
  });

  // effect+state로 두면 data 반영 직후 한 렌더 동안 빈 목록이 보이므로 렌더 중 계산
  const filteredData = useMemo(
    () =>
      data.filter((item: EgoData) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [data, searchTerm]
  );

  const searchTracking = useSearchTracking({
    resultCount: filteredData.length,
    loadedCount: data.length,
    isSuccess,
    hasNextPage,
    error,
  });
  const handleSearchChange = (value: string) => {
    searchTracking.onInput(value);
    setSearchTerm(value);
  };
  const handleCardSelect = (id: number) => {
    // 아직 보내지 않은 search가 select_content보다 먼저 가야 한다
    searchTracking.onSelect();
    trackEvent("select_content", {
      content_type: "ego",
      content_id: String(id),
      list_state: getListState(searchTerm, hasActiveEgoFilter(useEgoFilterStore.getState())),
    });
  };

  return (
    <>
      <DictionaryListHeader
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onCompositionStart={searchTracking.onCompositionStart}
        onCompositionEnd={searchTracking.onCompositionEnd}
        searchAriaLabel="E.G.O 이름 검색"
        filter={<EgoFilterPanel />}
        isFilterFullScreen
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-10 my-8">
        {insertListInfeedAds(
          filteredData.map((item: EgoData, index: number) => (
            <EgoThumbnailCard
              key={`${item.id}-${index}`}
              id={item.id}
              grade={item.grade}
              name={item.name}
              character={item.character}
              image={item.image}
              resources={item.resources ?? []}
              mainKeyword={pickMainKeywords(item.keyword)}
              onSelect={() => handleCardSelect(item.id)}
            />
          )),
          "col-span-2"
        )}
        {isPending &&
          Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <EgoThumbnailCardSkeleton key={`skeleton-${index}`} />
          ))}
      </div>

      {!isPending && filteredData.length === 0 && !error && (
        <div className="text-primary-200 text-center w-full my-8">
          결과가 없습니다.
        </div>
      )}

      {error && (
        <div className="text-primary-200 text-center w-full my-8">
          <ErrorMessage />
        </div>
      )}

      <div ref={sentinelRef} className="h-10 w-full" />
    </>
  );
};

export default TopTitleAndThumnailList;
