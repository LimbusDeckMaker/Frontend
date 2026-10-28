"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button, Tooltip } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { LuSearch } from "react-icons/lu";
import { getPassivePaginated } from "@/api/dictionaryPaginatedApi";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";
import ErrorMessage from "@/ui/ErrorMessage";
import Filter from "./PassiveFilter";
import { PassiveData } from "@/interfaces/passive";
import { ApiError } from "@/api/fetchClient";
import PassiveThumbnailCard from "./PassiveThumnailCard";
import PassiveThumbnailCardSkeleton from "./PassiveThumbnailCardSkeleton";
import { buildPageFetchKey } from "@/lib/pageFetchKey";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import { Input } from "@/ui/input/Input";

const PAGE_SIZE = 8;
const SKELETON_COUNT = 4;

interface FilterModalProps {
  openFilter: boolean;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}

const FilterModal: React.FC<FilterModalProps> = ({
  openFilter,
  setOpenFilter,
}) => {
  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setOpenFilter(false);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300 ${
        openFilter ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      onClick={handleBackgroundClick}
    >
      <div
        className={`h-5/6 max-h-screen w-11/12 max-w-sm overflow-y-auto rounded-lg bg-primary-500 transition-transform duration-300 ${
          openFilter ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex justify-end p-2">
          <button
            onClick={() => setOpenFilter(false)}
            className="text-2xl text-primary-100 hover:text-primary-200"
          >
            &times;
          </button>
        </div>
        <Filter />
      </div>
    </div>
  );
};

const PassiveThumbnailList: React.FC = () => {
  const [data, setData] = useState<PassiveData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  /** 마지막으로 응답(성공·실패)이 끝난 (옵션, 페이지) 키 — 현재 키와 다르면 옵션 변경 직후 */
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isSync, setIsSync] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const observerElem = useRef<HTMLDivElement | null>(null);

  // zustand에서 패시브 필터 옵션 가져오기
  const options = usePassiveFilterStore((state) => state.options);
  // 응답 대기 중(옵션 변경 직후 포함)에는 "검색 결과가 없습니다" 대신 스켈레톤 표시
  const isPending = isLoading || settledKey !== buildPageFetchKey(options, page);

  // 무한 스크롤 옵저버 콜백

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

  const prevOptionsRef = useRef(options);
  if (prevOptionsRef.current !== options) {
    prevOptionsRef.current = options;
    setPage(0);
    setData([]);
  }

  useEffect(() => {
    const option = {
      root: null,
      rootMargin: "20px",
      threshold: 0.2,
    };
    const observer = new IntersectionObserver(handleObserver, option);
    const currentElem = observerElem.current;
    if (currentElem) observer.observe(currentElem);
    return () => {
      if (currentElem) observer.unobserve(currentElem);
    };
  }, [handleObserver]);

  // API 호출
  const lastFetchKeyRef = useRef<string>(""); // 중복 호출 방지용 키
  useEffect(() => {
    const fetchKey = buildPageFetchKey(options, page);
    if (lastFetchKeyRef.current === fetchKey) {
      return; // 동일한 (options, page)이면 fetch 중복 금지
    }
    lastFetchKeyRef.current = fetchKey;
    const fetchPage = async () => {
      setIsLoading(true);
      try {
        const result = await getPassivePaginated({
          ...options,
          size: PAGE_SIZE,
          page,
        });
        const list: PassiveData[] = Array.isArray(result)
          ? result
          : (result.list ?? []);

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
        if (page === 0) {
          setData([]);
        }
      } finally {
        setIsLoading(false);
        setSettledKey(fetchKey);
      }
    };

    fetchPage();
  }, [options, page]);
  // 검색 & 페이징 처리
  // effect+state로 두면 data 반영 직후 한 렌더 동안 빈 목록이 보이므로 렌더 중 계산
  const filteredData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const term = searchTerm.trim().toLowerCase();
    const filtered = data.filter((item) => {
      if (!term) return true;
      const matchSinner = item.sinnerName.toLowerCase().includes(term);
      const matchIdentity = item.identityName.toLowerCase().includes(term);
      const matchKeyword = item.keyword.some((k) =>
        k.toLowerCase().includes(term)
      );
      return matchSinner || matchIdentity || matchKeyword;
    });

    return filtered.slice(0, (page + 1) * 15);
  }, [data, searchTerm, page]);

  return (
    <>
      {/* 헤더, 동기화, 검색 */}
      <div className="flex items-center justify-between">
        <span className="hidden whitespace-nowrap pr-2 text-3xl lg:block lg:text-4xl">
          패시브
        </span>

        <div className="my-2 grid h-fit w-full grid-cols-1 gap-2 sm:flex sm:justify-between md:h-10 lg:w-fit">
          <Button
            className="h-8 rounded bg-primary-400 px-4 py-0.5 text-lg text-primary-100 hover:bg-primary-300 lg:hidden lg:h-8 lg:text-sm"
            onClick={() => setOpenFilter(true)}
            placeholder={undefined}
          >
            <span className="whitespace-nowrap">필터</span>
          </Button>
          <span className="flex items-center gap-2"></span>

          <div className="flex gap-2">
            <Tooltip
              className="bg-primary-500 text-xs text-primary-100"
              content={
                <span>체크 시 3 동기화 후 이미지를 확인할 수 있습니다.</span>
              }
            >
              <Button
                className="flex min-w-[80px] items-center gap-2 rounded bg-primary-400 px-2 py-0 font-sansLight text-sm text-white hover:bg-primary-300 md:px-4 md:py-1 md:text-base"
                placeholder={undefined}
                onClick={() => setIsSync((prev) => !prev)}
              >
                <span className="whitespace-nowrap pt-1">동기화</span>
                {isSync ? (
                  <FaCheckCircle className="text-primary-200" />
                ) : (
                  <FaRegCircle className="text-primary-200" />
                )}
              </Button>
            </Tooltip>
            <div className="w-full md:w-auto">
              <Input
                type="search"
                placeholder="이름으로 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                radius="round"
                leftIcon={<LuSearch />}
                bgColor="light"
                className="!h-8 w-full min-w-[100px] text-base md:!h-10 md:min-w-[200px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 필터 모달 */}
      <FilterModal openFilter={openFilter} setOpenFilter={setOpenFilter} />

      {/* 로딩 / 에러 / 그리드 */}
      {isPending && data.length === 0 ? (
        <div className="my-8 grid grid-cols-1 gap-4">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <PassiveThumbnailCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="my-8 text-center">
          {error.message.includes("404") ? (
            <p className="text-primary-200">해당하는 패시브이 없습니다.</p>
          ) : (
            <ErrorMessage />
          )}
        </div>
      ) : (
        <div className="my-8 grid grid-cols-1 gap-4">
          {filteredData.length > 0 ? (
            insertListInfeedAds(
              filteredData.map((item: PassiveData, index: number) => (
                <PassiveThumbnailCard
                  key={index}
                  sinnerName={item.sinnerName}
                  identityName={item.identityName}
                  season={item.season}
                  grade={item.grade}
                  keyword={item.keyword}
                  afterProfileImage={item.afterProfileImage}
                  isSync={isSync}
                  identitySkillLevelInfos={item.identitySkillLevelInfos}
                />
              ))
            )
          ) : (
            <p className="w-full text-center text-primary-200">
              검색 결과가 없습니다.
            </p>
          )}
        </div>
      )}

      {/* 무한 스크롤 관찰용 div */}
      <div ref={observerElem} className="h-10" />
    </>
  );
};

export default PassiveThumbnailList;
