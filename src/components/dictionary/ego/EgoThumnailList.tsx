"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button, Spinner } from "@material-tailwind/react";
import { LuSearch } from "react-icons/lu";
import { getEgoPaginated } from "@/api/dictionaryPaginated.api";
import useStore from "@/zustand/store";
import EgoThumbnailCard from "./EgoThumbnailCard";
import ErrorMessage from "@/ui/ErrorMessage";
import Filter from "./EgoFilter";
import { EgoData, EgoOptions } from "@/interfaces/ego";
import { ApiError } from "@/interfaces/apiError";
import { Input } from "@/ui/Input/Input";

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

const TopTitleAndThumnailList = () => {
  const [data, setData] = useState<EgoData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState(false);
  const options = useStore((state) => state.egoOptionsState) as EgoOptions;

  const [filteredData, setFilteredData] = useState<EgoData[]>([]);
  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);
  const observerElem = useRef<HTMLDivElement | null>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (
        target.isIntersecting &&
        !isLoading &&
        !isLastPage &&
        error === null
      ) {
        setPage((prev) => prev + 1);
      }
    },
    [isLoading, isLastPage, error]
  );

  useEffect(() => {
    setPage(0);
    setData([]);
    setIsLastPage(false);
    setError(null);
  }, [options]);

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
    const fetchKey = JSON.stringify(options) + "|" + page;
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

        const isLast = result.last === true || list.length < PAGE_SIZE;
        setIsLastPage(isLast);

        if (page === 0) {
          setData(list);
        } else {
          setData((prev) => [...prev, ...list]);
        }
        setError(null);
      } catch (err) {
        setError({
          message: err instanceof Error ? err.message : "An error occurred",
          status: 500,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPage();
  }, [options, page]);

  useEffect(() => {
    const filtered = data.filter((item: EgoData) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredData(filtered);
  }, [data, searchTerm]);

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
        {filteredData.map((item: EgoData, index: number) => (
          <EgoThumbnailCard
            key={`${item.id}-${index}`}
            id={item.id}
            grade={item.grade}
            name={item.name}
            character={item.character}
            imageZoomIn={item.zoomImage}
            imageZoomOut={item.image}
          />
        ))}
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      )}

      {!isLoading && filteredData.length === 0 && !error && (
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
