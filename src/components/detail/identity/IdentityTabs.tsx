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
import { getIdentityDetail } from "@/api/detailAPI";
import { useCacheFirstQuery } from "@/hooks/useCacheFirstQuery";
import { loadIdentityDetailCache, loadIdentityDetailCacheSync } from "@/utils/cacheUtils";
import IdentityInfoBox from "@/components/detail/identity/IdentityInfoBox";
import IdentitySkills from "@/components/detail/identity/IdentitySkills";
import IdentityPassive from "@/components/detail/identity/IdentityPassive";
import Keyword from "@/components/detail/Keyword";
// import DetailImage from "@/components/detail/DetailImage";
import ErrorMessage from "@/ui/ErrorMessage";
import useStore from "@/zustand/store";
import keyword_data from "@/constants/keyword.json";
import { IdentityDetail } from "@/interfaces/identityDetail";

const IdentityTabs = () => {
  const id = useParams().id;
  const setSynchronization = useStore((state) => state.setSynchronizationState);
  const synchronization = useStore((state) => state.synchronizationState);
  
  // useCacheFirstQuery로 캐시 우선 로딩 및 SWR 패턴 적용
  const {
    data: identityData,
    isLoading: loading,
    error,
  } = useCacheFirstQuery<IdentityDetail>({
    queryKey: ["identity-detail", Number(id)],
    apiFn: () => getIdentityDetail(Number(id)),
    cacheLoader: () => loadIdentityDetailCache(Number(id)),
    syncCacheLoader: () => loadIdentityDetailCacheSync(Number(id)), // SSR 지원
    cachePath: `identity/details/${id}.json`,
  });

  // 디버깅
  console.log("IdentityTabs - identityData:", identityData);
  console.log("IdentityTabs - loading:", loading);
  console.log("IdentityTabs - error:", error);
  console.log("IdentityTabs - typeof identityData:", typeof identityData);
  console.log("IdentityTabs - identityData keys:", identityData ? Object.keys(identityData) : 'null');

  // identityData는 이미 IdentityDetail 타입 (data 속성 없음)
  const data = identityData as IdentityDetail | undefined;

  // 로딩 중이고 데이터도 없으면 로딩 표시
  if (loading && !data) {
    console.log("IdentityTabs - Showing loading spinner");
    return (
      <div className="flex justify-center items-center h-96">
        <Spinner className="w-8 h-8 text-primary-200" />
      </div>
    );
  }

  // 에러가 있고 데이터도 없으면 에러 표시
  if (error && !data) {
    console.log("IdentityTabs - Showing error message");
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  // 데이터가 없으면 아무것도 렌더링하지 않음
  if (!data) {
    console.log("IdentityTabs - No data available, returning null");
    return null;
  }

  console.log("IdentityTabs - Rendering with data:", data.id, data.name);

  const keywordInfo = data?.keyword?.some((kw: string) =>
    keyword_data.some((item) => item.name === kw && item.content)
  ) ?? false;

  const identitySkills = data
    ? [
        data.identitySkill1s,
        data.identitySkill2s,
        data.identitySkill3s,
        data.identityDefSkills,
      ].filter((skill) => skill !== undefined && skill !== null)
    : [];

  return (
    <div className="w/full mb-8">
      <Tabs value="스킬" orientation="horizontal" className="lg:flex">
        <div className="flex flex-col lg:items-start items-center gap-3 mt-4">
          {data && (
            <IdentityInfoBox
              character={data.character}
              name={data.name}
              afterProfileImage={data.afterProfileImage}
              affiliation={data.affiliation}
              grade={data.grade}
              season={data.season}
              releaseDate={data.releaseDate}
              obtainingMethod={data.obtainingMethod}
              resistance={data.resistance}
              status={data.status}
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
              className="text-white font-bold md:pl-10"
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
                {value === "스킬" && (
                  <IdentitySkills identitySkills={identitySkills} />
                )}
                {value === "패시브" && data && (
                  <IdentityPassive
                    identityPassives={data.identityPassives || []}
                  />
                )}
                {value === "키워드" &&
                  (keywordInfo && data ? (
                    <Keyword keywords={data.keyword} />
                  ) : (
                    <div className="text-primary-200 text-center w-full my-8">
                      키워드가 없습니다.
                    </div>
                  ))}
                {/* {value === "이미지" && (
                  <DetailImage
                    type="identity"
                    beforeImage={data.beforeImage}
                    afterImage={data.afterImage}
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

export default IdentityTabs;
