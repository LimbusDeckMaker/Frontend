"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@material-tailwind/react";
import { LuSearch } from "react-icons/lu";
import { getEgoPaginated } from "@/api/dictionaryPaginatedApi";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import { useDictionaryInfiniteList } from "@/hooks/useDictionaryInfiniteList";
import EgoThumbnailCard from "./EgoThumbnailCard";
import EgoThumbnailCardSkeleton from "./EgoThumbnailCardSkeleton";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import ErrorMessage from "@/ui/ErrorMessage";
import Filter from "./EgoFilter";
import type { EgoData, EgoOptions } from "@/interfaces/ego";
import { Input } from "@/ui/input/Input";

interface FilterModalProps {
  openFilter: boolean;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}

const FilterModal: React.FC<FilterModalProps> = ({
  openFilter,
  setOpenFilter,
}) => {
  const handleBackgroundClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (e.target === e.currentTarget) {
      setOpenFilter(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300 ${
        openFilter ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={handleBackgroundClick}
    >
      <div
        className={`bg-primary-500 p-0 h-5/6 rounded-lg w-11/12 max-w-sm transition-transform duration-300 max-h-screen overflow-y-auto ${
          openFilter ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex justify-end items-center m-0 p-2 pb-0 ">
          <button
            onClick={() => setOpenFilter(false)}
            className="text-primary-100 hover:text-primary-200 text-2xl"
          >
            &times;
          </button>
        </div>
        <Filter />
      </div>
    </div>
  );
};

const PAGE_SIZE = 15;
const SKELETON_COUNT = 6;

const TopTitleAndThumnailList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState(false);
  const options = useEgoFilterStore((state) => state.options);

  const {
    items: data,
    isLoadingMore: isPending,
    isError,
    sentinelRef,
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

  return (
    <>
      <div className="flex justify-between items-center">
        <span className="text-3xl lg:text-4xl whitespace-nowrap hidden lg:block pr-2">
          에고
        </span>

        <div className="my-2 grid grid-cols-1 sm:flex sm:justify-between w-full lg:w-fit gap-2 h-fit md:h-10">
          <Button
            className="h-8 lg:hidden bg-primary-400 lg:h-8 py-0.5 px-4 text-lg lg:text-sm text-primary-100 hover:bg-primary-300 rounded"
            onClick={() => setOpenFilter(true)}
            placeholder={undefined}
          >
            <span className="whitespace-nowrap">필터</span>
          </Button>
          <div className="flex gap-2">
            <div className="w-full md:w-auto">
              <Input
                type="search"
                placeholder="이름으로 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                radius="round"
                leftIcon={<LuSearch />}
                bgColor="light"
                className="!h-8 md:!h-10 w-full min-w-[100px] md:min-w-[200px] text-base"
              />
            </div>
          </div>
        </div>
      </div>

      <FilterModal openFilter={openFilter} setOpenFilter={setOpenFilter} />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 my-8">
        {insertListInfeedAds(
          filteredData.map((item: EgoData, index: number) => (
            <EgoThumbnailCard
              key={`${item.id}-${index}`}
              id={item.id}
              grade={item.grade}
              name={item.name}
              character={item.character}
              imageZoomIn={item.zoomImage}
              imageZoomOut={item.image}
            />
          )),
          "col-span-2"
        )}
        {isPending &&
          Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <EgoThumbnailCardSkeleton key={`skeleton-${index}`} />
          ))}
      </div>

      {!isPending && filteredData.length === 0 && !isError && (
        <div className="text-primary-200 text-center w-full my-8">
          결과가 없습니다.
        </div>
      )}

      {isError && (
        <div className="text-primary-200 text-center w-full my-8">
          <ErrorMessage />
        </div>
      )}

      <div ref={sentinelRef} className="h-10 w-full" />
    </>
  );
};

export default TopTitleAndThumnailList;
