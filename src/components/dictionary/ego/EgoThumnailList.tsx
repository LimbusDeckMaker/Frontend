"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "@material-tailwind/react";
import { LuSearch } from "react-icons/lu";
import { getEgoPaginated } from "@/api/dictionaryPaginatedApi";
import { useEgoFilterStore } from "@/zustand/useEgoFilterStore";
import EgoThumbnailCard from "./EgoThumbnailCard";
import EgoThumbnailCardSkeleton from "./EgoThumbnailCardSkeleton";
import { buildPageFetchKey } from "@/lib/pageFetchKey";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import ErrorMessage from "@/ui/ErrorMessage";
import Filter from "./EgoFilter";
import { EgoData } from "@/interfaces/ego";
import { ApiError } from "@/api/fetchClient";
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
  const [data, setData] = useState<EgoData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  /** 마지막으로 응답(성공·실패)이 끝난 (옵션, 페이지) 키 — 현재 키와 다르면 첫 fetch 시작 전·옵션 변경 직후 */
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState(false);
  const options = useEgoFilterStore((state) => state.options);

  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);
  // 응답 대기 중(첫 렌더·옵션 변경 직후 포함)에는 "결과 없음" 대신 스켈레톤 표시
  const isPending = isLoading || settledKey !== buildPageFetchKey(options, page);
  const observerElem = useRef<HTMLDivElement | null>(null);

  // Ref로 최신 상태를 추적하여 Observer 콜백이 항상 최신 값을 참조
  const isLoadingRef = useRef(false);
  const isLastPageRef = useRef(false);
  const errorRef = useRef<ApiError | null>(null);

  useEffect(() => {
    isLoadingRef.current = isLoading;
    isLastPageRef.current = isLastPage;
    errorRef.current = error;
  }, [isLoading, isLastPage, error]);

  // Observer 콜백: ref로 최신 상태를 읽으므로 의존성 없음
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (
        target.isIntersecting &&
        !isLoadingRef.current &&
        !isLastPageRef.current &&
        errorRef.current === null
      ) {
        setPage((prev) => prev + 1);
      }
    },
    [] // 의존성 없음 — ref를 통해 항상 최신 값 참조
  );

  const prevOptionsRef = useRef(options);
  if (prevOptionsRef.current !== options) {
    prevOptionsRef.current = options;
    setPage(0);
    setData([]);
    setIsLastPage(false);
    setError(null);
  }

  // Observer 등록 — handleObserver가 안정적이므로 한 번만 등록
  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: "200px",
      threshold: 0,
    });
    const currentElem = observerElem.current;
    if (currentElem) observer.observe(currentElem);
    return () => {
      if (currentElem) observer.unobserve(currentElem);
    };
  }, [handleObserver]);

  const lastFetchKeyRef = useRef<string>("");
  useEffect(() => {
    const fetchKey = buildPageFetchKey(options, page);
    if (lastFetchKeyRef.current === fetchKey) return;
    lastFetchKeyRef.current = fetchKey;

    const fetchPage = async () => {
      setIsLoading(true);
      try {
        const result = await getEgoPaginated({
          ...options,
          size: PAGE_SIZE,
          page,
        });

        const list: EgoData[] = Array.isArray(result)
          ? result
          : result.list ?? [];

        const isLast = list.length < PAGE_SIZE;
        setIsLastPage(isLast);

        if (page === 0) {
          setData(list);
        } else {
          setData((prev) => [...prev, ...list]);
        }
        setError(null);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err
            : new ApiError(
                err instanceof Error ? err.message : "An error occurred",
                500
              )
        );
      } finally {
        setIsLoading(false);
        setSettledKey(fetchKey);
      }
    };

    fetchPage();
  }, [options, page]);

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

      <div ref={observerElem} className="h-10 w-full" />
    </>
  );
};

export default TopTitleAndThumnailList;
