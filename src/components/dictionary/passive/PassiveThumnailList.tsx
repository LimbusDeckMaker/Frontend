"use client";

import React, { useState, useMemo } from "react";
import DictionaryListHeader from "../DictionaryListHeader";
import { useSearchTracking } from "@/hooks/useSearchTracking";
import { getPassivePaginated } from "@/api/dictionaryPaginatedApi";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import { useDictionaryInfiniteList } from "@/hooks/useDictionaryInfiniteList";
import ErrorMessage from "@/ui/ErrorMessage";
import PassiveFilterPanel from "./PassiveFilterPanel";
import type { PassiveData, PassiveOptions } from "@/interfaces/passive";
import PassiveThumbnailCard from "./PassiveThumnailCard";
import PassiveThumbnailCardSkeleton from "./PassiveThumbnailCardSkeleton";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";

const PAGE_SIZE = 8;
const SKELETON_COUNT = 4;

const PassiveThumbnailList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const options = usePassiveFilterStore((state) => state.options);
  const {
    items: data,
    isLoadingMore: isPending,
    error,
    sentinelRef,
    isSuccess,
    hasNextPage,
  } = useDictionaryInfiniteList<PassiveData, PassiveOptions>({
    domain: "passive",
    options,
    pageSize: PAGE_SIZE,
    fetchPage: getPassivePaginated,
  });

  // effect+state로 두면 data 반영 직후 한 렌더 동안 빈 목록이 보이므로 렌더 중 계산
  const filteredData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return data;
    return data.filter(
      (item) =>
        item.sinnerName.toLowerCase().includes(term) ||
        item.identityName.toLowerCase().includes(term) ||
        item.keyword.some((k) => k.toLowerCase().includes(term))
    );
  }, [data, searchTerm]);

  const searchTracking = useSearchTracking({
    resultCount: filteredData.length,
    loadedCount: data.length,
    isSuccess,
    hasNextPage,
    error,
    isNotFoundEmpty: true,
  });
  const handleSearchChange = (value: string) => {
    searchTracking.onInput(value);
    setSearchTerm(value);
  };

  return (
    <>
      {/* 검색 (동기화 토글은 시안에 없어 제거 — 카드는 3 동기화 기준 표시) */}
      <DictionaryListHeader
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onCompositionStart={searchTracking.onCompositionStart}
        onCompositionEnd={searchTracking.onCompositionEnd}
        searchAriaLabel="패시브 검색"
        filter={<PassiveFilterPanel />}
        isFilterFullScreen
      />

      {/* 리스트 렌더링 */}
      <div className="grid grid-cols-2 gap-2.5 my-8 lg:grid-cols-1">
        {insertListInfeedAds(
          filteredData.map((item: PassiveData, index: number) => (
            <PassiveThumbnailCard
              key={`${item.identityName}-${index}`}
              sinnerName={item.sinnerName}
              identityName={item.identityName}
              beforeImage={item.beforeImage}
              afterProfileImage={item.afterProfileImage}
              identitySkillLevelInfos={item.identitySkillLevelInfos}
            />
          )),
          "col-span-2 lg:col-span-1"
        )}
        {isPending &&
          Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <PassiveThumbnailCardSkeleton key={`skeleton-${index}`} />
          ))}
      </div>

      {/* 상태 메시지 */}
      {!isPending && filteredData.length === 0 && !error && (
        <div className="text-primary-200 text-center w-full my-8">
          결과가 없습니다.
        </div>
      )}

      {error && (
        <div className="text-primary-200 text-center w-full my-8">
          {/* 패시브 API는 결과가 없으면 404 — 기존 동작 유지 */}
          {error.message.includes("404") ? (
            "해당하는 패시브가 없습니다."
          ) : (
            <ErrorMessage />
          )}
        </div>
      )}

      {/* ─── 관찰 지점 ─── */}
      <div ref={sentinelRef} className="h-10 w-full" />
    </>
  );
};

export default PassiveThumbnailList;
