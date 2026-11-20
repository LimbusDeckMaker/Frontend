"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "@material-tailwind/react";
import { LuSearch } from "react-icons/lu";
import { getIdentityPaginated } from "@/api/dictionaryPaginatedApi";
import { useIdentityFilterStore } from "@/zustand/useIdentityFilterStore";
import IdentityThumbnailCard from "./IdentityThumbnailCard";
import IdentityThumbnailCardSkeleton from "./IdentityThumbnailCardSkeleton";
import { buildPageFetchKey } from "@/lib/pageFetchKey";
import { insertListInfeedAds } from "@/components/main/ad/ListInfeedAd";
import ErrorMessage from "@/ui/ErrorMessage";
import nicknamesData from "@/constants/nicknames.json";
import Filter from "./IdentityFilter";
import { IdentityData } from "@/interfaces/identity";
import { ApiError } from "@/api/fetchClient";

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
const SKELETON_COUNT = 10;

const NICKNAMES_BY_ID: Record<string, string[]> = (
  nicknamesData as { id: string; nicknames: string[] }[]
).reduce<Record<string, string[]>>((acc, item) => {
  acc[item.id] = item.nicknames;
  return acc;
}, {});

const TopTitleAndThumnailList = () => {
  const [data, setData] = useState<IdentityData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  /** 마지막으로 응답(성공·실패)이 끝난 (옵션, 페이지) 키 — 현재 키와 다르면 첫 fetch 시작 전·옵션 변경 직후 */
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState(false);
  const options = useIdentityFilterStore((state) => state.options);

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

  // 옵션 변경 시 전체 초기화 — render-time 상태 조정 (effect 대신)
  const prevOptionsRef = useRef(options);
  if (prevOptionsRef.current !== options) {
    prevOptionsRef.current = options;
    setPage(0);
    setData([]);
    setIsLastPage(false);
    setError(null);
  }

  // Observer 등록 — 응답이 끝날 때마다(settledKey) 재등록한다.
  // observe()는 등록 직후 현재 교차 상태를 한 번 통지하므로, 로드 후에도 관찰 지점이
  // 화면 안에 남아있는 경우(첫 페이지가 뷰포트를 못 채우는 넓은 화면)에도 다음 페이지를 이어서 불러온다.
  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: "200px",
      threshold: 0,
    });

    const currentElem = observerElem.current;
    if (currentElem) observer.observe(currentElem);

    return () => {
      observer.disconnect();
    };
  }, [handleObserver, settledKey]);

  const lastFetchKeyRef = useRef<string>("");

  // 데이터 페칭
  useEffect(() => {
    const fetchKey = buildPageFetchKey(options, page);
    if (lastFetchKeyRef.current === fetchKey) return;
    lastFetchKeyRef.current = fetchKey;

    const fetchPage = async () => {
      setIsLoading(true);
      try {
        const result = await getIdentityPaginated({
          ...options,
          size: PAGE_SIZE,
          page,
        });

        const list: IdentityData[] = Array.isArray(result)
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
      <div className="flex items-center gap-3 lg:block">
        <Button
          className="h-8 lg:hidden shrink-0 bg-primary-400 py-0.5 px-4 text-lg text-primary-100 hover:bg-primary-300 rounded"
          onClick={() => setOpenFilter(true)}
          placeholder={undefined}
        >
          <span className="whitespace-nowrap">필터</span>
        </Button>

        {/* TODO(시안 제외): 시안에 없어 동기화(before/after 이미지 전환) 토글 제거 — 카드는 beforeImage 우선 표시. 기능 유지 여부 확인 필요 */}
      {/* 시안: 폭 전체 밑줄형 검색 바 */}
        <div className="relative flex-1 border-b border-primary-200 font-pretendard-regular">
          <input
            type="search"
            placeholder="검색어를 입력하세요!"
            aria-label="인격 이름 검색"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent pb-2 pr-10 text-lg text-primary-100 outline-none placeholder:text-primary-200 lg:text-[22px]"
          />
          <LuSearch className="pointer-events-none absolute bottom-2 right-0 size-6 text-primary-200 lg:size-8" />
        </div>
      </div>
      <FilterModal openFilter={openFilter} setOpenFilter={setOpenFilter} />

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
              imageBefore={item.beforeImage}
              imageAfter={item.afterImage}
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
      <div ref={observerElem} className="h-10 w-full" />
    </>
  );
};

export default TopTitleAndThumnailList;
