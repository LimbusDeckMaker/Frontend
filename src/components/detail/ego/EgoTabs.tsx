"use client";

import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
  Button,
  Spinner,
} from "@material-tailwind/react";
import { useParams } from "next/navigation";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { getEgoDetail } from "@/api/detailAPI";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { loadEgoDetailCache, loadEgoDetailCacheSync } from "@/utils/cacheUtils";
import EgoInfoBox from "@/components/detail/ego/EgoInfoBox";
import EgoSkills from "@/components/detail/ego/EgoSkills";
import EgoPassive from "@/components/detail/ego/EgoPassive";
import Keyword from "@/components/detail/Keyword";
// import DetailImage from "@/components/detail/DetailImage";
import ErrorMessage from "@/ui/ErrorMessage";
import useStore from "@/zustand/store";
import keyword_data from "@/constants/keyword.json";
import { EgoDetail } from "@/interfaces/egoDetail";

const EgoTabs = () => {
  const id = useParams().id;
  const setSynchronization = useStore((state) => state.setSynchronizationState);
  const synchronization = useStore((state) => state.synchronizationState);
  
  // useCacheFirstQuery로 캐시 우선 로딩 및 SWR 패턴 적용
  const {
    data: egoData,
    isLoading: loading,
    error,
  } = useCacheFirstQuery<EgoDetail>({
    queryKey: ["ego-detail", Number(id)],
    apiFn: () => getEgoDetail(Number(id)),
    cacheLoader: () => loadEgoDetailCache(Number(id)) as Promise<EgoDetail | null>,
    syncCacheLoader: () => loadEgoDetailCacheSync(Number(id)) as EgoDetail | null,
    cachePath: `ego/details/${id}.json`,
  });

  // 디버깅
  console.log("EgoTabs - egoData:", egoData);
  console.log("EgoTabs - loading:", loading);
  console.log("EgoTabs - error:", error);

  // egoData는 이미 EgoDetail 타입 (data 속성 없음)
  const data = egoData;

  // 캐시 데이터가 없을 때만 로딩 표시
  if (loading && !data) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spinner className="w-8 h-8 text-primary-200" />
      </div>
    );
  }

  // 캐시 데이터도 없고 에러가 발생한 경우에만 에러 표시
  if (error && !data) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  const keywordInfo = data?.keyword?.some((kw: string) =>
    keyword_data.some((item) => item.name === kw && item.content)
  ) ?? false;

  return (
    <div className="w-full mb-8">
      <Tabs value="스킬" orientation="horizontal" className="lg:flex">
        <div className="flex flex-col lg:items-start items-center gap-3 mt-4">
          {data && (
            <EgoInfoBox
              character={data.character}
              name={data.name}
              zoomImage={data.zoomImage}
              grade={data.grade}
              season={data.season}
              resistance={data.resistance}
              releaseDate={data.releaseDate}
              obtainingMethod={data.obtainingMethod}
              cost={data.cost}
            />
          )}

          <TabsHeader
            className="w-64 md:flex md:flex-col bg-primary-500"
            placeholder={"TabsHeader"}
            indicatorProps={{
              className: "bg-primary-300 shadow-none mx-1",
            }}
          >
            {menu.map((value) => (
              <Tab
                key={value}
                value={value}
                placeholder={"Tab"}
                className="text-primary-100 mt-1 font-bold md:text-xl text-base p-0 md:p-1"
              >
                {value}
              </Tab>
            ))}
          </TabsHeader>
        </div>
        <TabsBody
          placeholder={"TabsBody"}
          animate={{
            initial: { y: 0, x: 0 },
            mount: { y: 0, x: 0 },
            unmount: { y: 50, x: 0 },
          }}
        >
          {menu.map((value) => (
            <TabPanel
              key={value}
              value={value}
              className="text-white font-bold lg:pl-10 w-full"
            >
              <div className="flex justify-between">
                <span className="text-xl md:text-4xl text-primary-100">
                  {value}
                </span>

                {(value === "스킬" || value === "패시브") && (
                  <Button
                    className="flex gap-2 items-center bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white hover:bg-primary-300 rounded"
                    placeholder={undefined}
                    onClick={() =>
                      setSynchronization({
                        synchronization:
                          (synchronization.synchronization + 1) % 2,
                      })
                    }
                  >
                    <span className="pt-1 whitespace-nowrap">4동기화</span>

                    {synchronization.synchronization ? (
                      <FaCheckCircle className="text-primary-200" />
                    ) : (
                      <FaRegCircle className="text-primary-200" />
                    )}
                  </Button>
                )}
              </div>

              <div className="py-1">
                {value === "스킬" &&
                  data?.egoskills &&
                  data?.egoCorSkills && (
                    <EgoSkills
                      EgoSkills={{
                        EgoSkill1s: [data.egoskills],
                        EgoSkill2s: [data.egoCorSkills],
                      }}
                    />
                  )}
                {value === "패시브" && data?.passive && (
                  <EgoPassive Egodata={data.passive} />
                )}
                {value === "키워드" &&
                  (keywordInfo && data ? (
                    <Keyword keywords={data.keyword} />
                  ) : (
                    <div className="text-primary-200 text-center w-full my-8">
                      키워드가 없습니다.
                    </div>
                  ))}
                {/* {value === "이미지" && data.image && data.zoomImage && (
                  <DetailImage
                    type="ego"
                    beforeImage={data.image}
                    afterImage={data.corImage}
                  />
                )} */}
              </div>
            </TabPanel>
          ))}
        </TabsBody>
      </Tabs>
    </div>
  );
};

const menu = ["스킬", "패시브", "키워드"];

export default EgoTabs;
