"use client";

import { useState, useMemo } from "react";
import DictionaryListHeader from "../DictionaryListHeader";
import { getIdentityPaginated } from "@/api/dictionaryPaginatedApi";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import { useDictionaryInfiniteList } from "@/hooks/useDictionaryInfiniteList";
import IdentityThumbnailCard from "./IdentityThumbnailCard";
import IdentityThumbnailCardSkeleton from "./IdentityThumbnailCardSkeleton";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import ErrorMessage from "@/ui/ErrorMessage";
import nicknamesData from "@/constants/nicknames.json";
import { getIdentityCardImage } from "@/lib/identityCardImage";
import IdentityFilterPanel from "./IdentityFilterPanel";
import type { IdentityData, IdentityOptions } from "@/interfaces/identity";

const PAGE_SIZE = 15;
const SKELETON_COUNT = 10;

const NICKNAMES_BY_ID: Record<string, string[]> = (
  nicknamesData as { id: string; nicknames: string[] }[]
).reduce<Record<string, string[]>>((acc, item) => {
  acc[item.id] = item.nicknames;
  return acc;
}, {});

const TopTitleAndThumnailList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const options = useIdentityFilterStore((state) => state.options);
  const isSync3Illust = useIdentityFilterStore((state) => state.isSync3Illust);
  const {
    items: data,
    isLoadingMore: isPending,
    error,
    sentinelRef,
  } = useDictionaryInfiniteList<IdentityData, IdentityOptions>({
    domain: "identity",
    options,
    pageSize: PAGE_SIZE,
    fetchPage: getIdentityPaginated,
  });

  // 검색 필터링 — effect+state로 두면 data 반영 직후 한 렌더 동안 빈 목록이 보이므로 렌더 중 계산
  const filteredData = useMemo(
    () =>
      data.filter((item) => {
        const nameMatch = item.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
        const nicknameMatch =
          NICKNAMES_BY_ID[item.id]?.some((nickname) =>
            nickname.toLowerCase().includes(searchTerm.toLowerCase())
          ) ?? false;

        return nameMatch || nicknameMatch;
      }),
    [data, searchTerm]
  );

  return (
    <>
      {/* TODO(시안 제외): 시안에 없어 동기화(before/after 이미지 전환) 토글 제거 — 카드는 beforeImage 우선 표시. 기능 유지 여부 확인 필요 */}
      <DictionaryListHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchAriaLabel="인격 이름 검색"
        filter={<IdentityFilterPanel />}
        isFilterFullScreen
      />

      {/* 리스트 렌더링 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6 lg:gap-x-6 lg:gap-y-10 my-8">
        {insertListInfeedAds(
          filteredData.map((item: IdentityData, index: number) => (
            <IdentityThumbnailCard
              key={`${item.id}-${index}`}
              id={item.id}
              grade={item.grade}
              name={item.name}
              character={item.character}
              imageZoom={getIdentityCardImage({
                isSync3Illust,
                afterZoom: item.afterZoomImage,
                beforeZoom: item.beforeZoomImage,
              })}
              imageBefore={item.beforeImage}
              imageAfter={item.afterImage}
              mainKeyword={item.mainKeyword ?? []}
            />
          )),
          "col-span-2"
        )}
        {isPending &&
          Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <IdentityThumbnailCardSkeleton key={`skeleton-${index}`} />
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
          <ErrorMessage />
        </div>
      )}

      {/* ─── 관찰 지점 ─── */}
      <div ref={sentinelRef} className="h-10 w-full" />
    </>
  );
};

export default TopTitleAndThumnailList;
