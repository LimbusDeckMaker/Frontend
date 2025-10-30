"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button, Input, Tooltip, Spinner } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { LuSearch } from "react-icons/lu";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { fetchIdentityList } from "@/api/mainApi";
import { loadIdentityListCache } from "@/utils/cacheUtils";
import useStore from "@/zustand/store"; // zustand 스토어 import
import IdentityThumbnailCard from "./IdentityThumbnailCard";
import ErrorMessage from "@/ui/ErrorMessage";
import nicknamesData from "@/constants/nicknames.json";
import Filter from "./IdentityFilter";
import { Identity } from "@/interfaces/identity";

type IdentityList = Awaited<ReturnType<typeof fetchIdentityList>>;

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

const TopTitleAndThumnailList = () => {
  const [isSync, setIsSync] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState(false);
  const options = useStore((state) => state.optionsState);
  const [nicknames, setNicknames] = useState<{ [key: string]: string[] }>({});
  const [page, setPage] = useState(0);
  const observerElem = useRef<HTMLDivElement | null>(null);

  // 캐시 기반 데이터 로딩
  const {
    data: allData,
    isLoading,
    error,
  } = useCacheFirstQuery<IdentityList>({
    queryKey: ["identity", "all"],
    apiFn: fetchIdentityList,
    cacheLoader: loadIdentityListCache,
    cachePath: "identity/all.json",
  });

  // 필터링된 데이터 (options 기반)
  const filteredData = useMemo(() => {
    if (!allData) {
      return [];
    }

    const getMinSpeed = (it: any) => (it?.minSpeed ?? it?.speed ?? 0) as number;
    const getMaxSpeed = (it: any) => (it?.maxSpeed ?? it?.speed ?? 0) as number;
    const getMinWeight = (it: any) =>
      (it?.minWeight ?? it?.weight ?? 0) as number;
    const getMaxWeight = (it: any) =>
      (it?.maxWeight ?? it?.weight ?? 0) as number;

    return allData.filter((item) => {
      // minSpeed, maxSpeed 필터 (아이템의 min/max 기준 비교)
      if (
        options.minSpeed !== undefined &&
        getMinSpeed(item) < options.minSpeed
      ) {
        return false;
      }
      if (
        options.maxSpeed !== undefined &&
        getMaxSpeed(item) > options.maxSpeed
      ) {
        return false;
      }

      // minWeight, maxWeight 필터 (아이템의 min/max 기준 비교)
      if (
        options.minWeight !== undefined &&
        getMinWeight(item) < options.minWeight
      ) {
        return false;
      }
      if (
        options.maxWeight !== undefined &&
        getMaxWeight(item) > options.maxWeight
      ) {
        return false;
      }

      // grade 필터 (문자열 배열을 숫자로 변환하여 비교)
      if (options.grade && options.grade.length > 0) {
        const gradeNumbers = options.grade.map((g) => parseInt(g));
        if (!gradeNumbers.includes((item as any).grade)) {
          return false;
        }
      }

      // season 필터 (문자열 배열을 숫자로 변환하여 비교)
      if (options.season && options.season.length > 0) {
        const seasonNumbers = options.season.map((s) => parseInt(s));
        if (!seasonNumbers.includes((item as any).season)) {
          return false;
        }
      }

      // sinner 필터 (실제 데이터에서는 character 필드)
      if (
        options.sinner &&
        options.sinner.length > 0 &&
        !options.sinner.includes((item as any).character)
      ) {
        return false;
      }

      // affiliation 필터
      if (
        options.affiliation &&
        options.affiliation.length > 0 &&
        !options.affiliation.includes((item as any).affiliation)
      ) {
        return false;
      }

      // keyword 필터
      if (options.keyword && options.keyword.length > 0) {
        const hasKeyword = options.keyword.some((kw) =>
          ((item as any).keyword as string[]).includes(kw)
        );
        if (!hasKeyword) {
          return false;
        }
      }

      // etcKeyword 필터 (keyword 배열에서도 검색)
      if (options.etcKeyword && options.etcKeyword.length > 0) {
        const hasEtcKeyword = options.etcKeyword.some((kw) =>
          ((item as any).keyword as string[]).includes(kw)
        );
        if (!hasEtcKeyword) {
          return false;
        }
      }

      // resources 필터
      if (options.resources && options.resources.length > 0) {
        const hasResource = options.resources.some((res) =>
          ((item as any).resources as string[]).includes(res)
        );
        if (!hasResource) {
          return false;
        }
      }

      // types 필터
      if (options.types && options.types.length > 0) {
        const hasType = options.types.some((type) =>
          ((item as any).types as string[]).includes(type)
        );
        if (!hasType) {
          return false;
        }
      }

      return true;
    });
  }, [allData, options]);

  // 검색어 필터링
  const searchFilteredData = useMemo(() => {
    if (!filteredData) {
      return [];
    }
    if (!searchTerm) {
      return filteredData;
    }

    return filteredData.filter((item: Identity) => {
      const nameMatch = item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const nicknameMatch =
        nicknames[item.id]?.some((nickname) =>
          nickname.toLowerCase().includes(searchTerm.toLowerCase())
        ) || false;
      return nameMatch || nicknameMatch;
    });
  }, [filteredData, searchTerm, nicknames]);

  // 페이지네이션된 데이터
  const paginatedData = useMemo(() => {
    return searchFilteredData.slice(0, (page + 1) * 15);
  }, [searchFilteredData, page]);

  // 무한 스크롤
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (
        target.isIntersecting &&
        !isLoading &&
        paginatedData.length < searchFilteredData.length
      ) {
        setPage((prev) => prev + 1);
      }
    },
    [isLoading, paginatedData.length, searchFilteredData.length]
  );

  // options 변경 시 페이지 리셋
  useEffect(() => {
    setPage(0);
  }, [options]);

  useEffect(() => {
    const option = {
      root: null,
      rootMargin: "20px",
      threshold: 0.2,
    };
    const observer = new IntersectionObserver(handleObserver, option);
    const currentElem = observerElem.current;
    if (currentElem) {
      observer.observe(currentElem);
    }
    return () => {
      if (currentElem) {
        observer.unobserve(currentElem);
      }
    };
  }, [handleObserver]);

  useEffect(() => {
    const nicknamesMap: { [key: string]: string[] } = {};
    nicknamesData.forEach((item: { id: string; nicknames: string[] }) => {
      nicknamesMap[item.id] = item.nicknames;
    });
    setNicknames(nicknamesMap);
  }, []);

  return (
    <>
      <div className="flex justify-between items-center">
        <span className="text-3xl lg:text-4xl whitespace-nowrap hidden lg:block pr-2">
          인격
        </span>

        <div className="my-2 grid grid-cols-1 sm:flex sm:justify-between w-full lg:w-fit gap-2 h-fit md:h-10">
          <Button
            className="h-8 lg:hidden bg-primary-400 lg:h-8 py-0.5 px-4 text-lg lg:text-sm text-primary-100 hover:bg-primary-300 rounded"
            onClick={() => setOpenFilter(true)}
            placeholder={undefined}
          >
            <span className="whitespace-nowrap">필터</span>
          </Button>
          <span className="items-center flex gap-2"></span>

          <div className="flex gap-2">
            <Tooltip
              className="bg-primary-500 text-primary-100 text-xs"
              content={
                <span>체크 시 3 동기화 후 이미지를 확인할 수 있습니다.</span>
              }
            >
              <Button
                className="min-w-[80px] flex gap-2 items-center bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white hover:bg-primary-300 rounded"
                placeholder={undefined}
                onClick={() => setIsSync((prev) => !prev)}
              >
                <span className="pt-1 whitespace-nowrap">동기화</span>
                {isSync ? (
                  <FaCheckCircle className="text-primary-200" />
                ) : (
                  <FaRegCircle className="text-primary-200" />
                )}
              </Button>
            </Tooltip>
            <div className="relative flex w-full gap-2 md:w-max">
              <Input
                type="search"
                placeholder="이름으로 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                containerProps={{
                  className:
                    "min-w-[100px] md:min-w-[200px] !bg-primary-400 !rounded-full !pt-1 !h-8 md:!h-10",
                }}
                className="!border-none pl-9 placeholder:text-primary-100 text-white focus:!border-primary-300 !focus:ring-0 !focus:outline-none !focus:ring-0 !focus:ring-offset-0 !focus:ring-offset-transparent !focus:border-transparent !focus:ring-transparent"
                labelProps={{
                  className: "before:content-none after:content-none",
                }}
                crossOrigin={undefined}
              />
              <div className="!absolute left-3 top-[8px]">
                <LuSearch className="md:w-6 md:h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <FilterModal openFilter={openFilter} setOpenFilter={setOpenFilter} />
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : error ? (
        <div className="text-primary-200 text-center w-full my-8">
          <ErrorMessage />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 my-8">
            {paginatedData.length > 0 ? (
              paginatedData.map((item: Identity, index: number) => (
                <IdentityThumbnailCard
                  key={index}
                  id={item.id}
                  grade={item.grade}
                  name={item.name}
                  character={item.character}
                  imageBefore={item.beforeImage}
                  imageAfter={item.afterImage || item.beforeImage}
                  isSync={isSync}
                />
              ))
            ) : (
              <div className="text-primary-200 text-center w-full">
                검색 결과가 없습니다.
              </div>
            )}
          </div>
        </>
      )}

      {/* 무한 스크롤 감지용 요소 */}
      <div ref={observerElem} className="h-10" />
    </>
  );
};

export default TopTitleAndThumnailList;
