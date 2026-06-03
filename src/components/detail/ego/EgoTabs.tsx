"use client";

import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
  Spinner,
  useTabs,
} from "@material-tailwind/react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ComponentProps } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEgoDetail } from "@/api/detailAPI";
import EgoInfoBox from "@/components/detail/ego/EgoInfoBox";
import EgoSkills from "@/components/detail/ego/EgoSkills";
import EgoPassive from "@/components/detail/ego/EgoPassive";
import Keyword from "@/components/detail/Keyword";
import ErrorMessage from "@/ui/ErrorMessage";
import useStore from "@/zustand/store";
import keyword_data from "@/constants/keyword.json";
import sinnersData from "@/constants/sinners.json";
import { cn } from "@/lib/utils";
import SyncButton from "@/components/detail/identity/identityTab/syncButton";
import SortOrderButton, {
  type SortOrder,
} from "@/components/detail/identity/identityTab/sortOrderButton";
import UserReviewSection from "@/components/detail/review/UserReviewSection";
import { normalizeKeyword } from "@/utils/keywordHighlight";

const STALE_MS = 5 * 60 * 1000;

const menu = ["스킬", "패시브", "키워드", "유저 평가"] as const;

const EgoTabs = () => {
  const setSynchronization = useStore((state) => state.setSynchronizationState);
  const [sortOrder, setSortOrder] = useState<SortOrder>("인기순");

  useEffect(() => {
    return () => {
      setSynchronization({ synchronization: 0 });
    };
  }, [setSynchronization]);

  const rawId = useParams().id;
  const idParam =
    typeof rawId === "string"
      ? rawId
      : Array.isArray(rawId)
        ? rawId[0]
        : undefined;
  const numericId = idParam != null ? Number(idParam) : NaN;
  const idValid = Number.isFinite(numericId);

  const {
    data: egoData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["egoDetail", numericId] as const,
    queryFn: () => getEgoDetail(numericId),
    enabled: idValid,
    staleTime: STALE_MS,
  });

  if (!idValid) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage title="잘못된 주소예요." message="에고 ID를 확인해 주세요." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spinner className="w-8 h-8 text-primary-200" />
      </div>
    );
  }

  if (isError || !egoData) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  const keywordInfo = egoData.keyword.some((kw: string) => {
    const normalizedKw = normalizeKeyword(kw);
    return keyword_data.some(
      (item) => normalizeKeyword(item.name) === normalizedKw && item.content
    );
  });

  const sinnerIdx = egoData.character
    ? sinnersData.findIndex((s) => s.name === egoData.character)
    : -1;
  const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;

  return (
    <div className="mb-8 overflow-visible">
      <Tabs
        value={menu[0]}
        orientation="horizontal"
        className="flex flex-col w-full gap-2 sm:gap-4 overflow-visible"
      >
        <div className="flex flex-col lg:items-start items-center gap-2 mt-4">
          <EgoInfoBox
            character={egoData.character}
            name={egoData.name}
            zoomImage={egoData.zoomImage}
            corImage={egoData.corImage}
            grade={egoData.grade}
            season={egoData.season}
            resistance={egoData.resistance}
            releaseDate={egoData.releaseDate}
            obtainingMethod={egoData.obtainingMethod}
            cost={egoData.cost}
          />
        </div>
        <div className="w-full overflow-visible">
          <div className="flex flex-col sm:flex-row sm:items-stretch sm:gap-0 sm:rounded-lg overflow-visible">
            <div className="relative w-full sm:w-[144px] sm:flex-shrink-0 sm:min-h-0 flex flex-col gap-1 order-1 sm:flex-col-reverse min-w-0 sm:rounded-l-lg overflow-hidden sm:bg-primary-500">
              {egoData.character && (
                <LeftColumnLogo character={egoData.character} />
              )}
              <div className="w-full mt-1 sm:mt-0 sm:w-[144px] flex flex-col-reverse sm:flex-1 sm:flex sm:flex-col sm:min-h-0 sm:gap-1 sm:bg-primary-450 sm:items-start">
                <EgoTabsHeaderRow
                  character={egoData.character}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                />
                <div
                  className="sm:flex-1 sm:min-h-0 sm:w-full sm:flex [&>nav]:sm:flex-1 [&>nav]:sm:min-h-0 [&>nav]:sm:w-full [&>nav]:sm:h-full bg-no-repeat bg-left-bottom bg-[length:120px_auto] identity-tab-logo-bg"
                  style={
                    {
                      "--identity-logo-bg": `url(/assets/profile/logo/${logoNumber}.webp)`,
                    } as CSSProperties
                  }
                >
                  <TabsHeader
                    className="bg-primary-500 bg-opacity-100 mb-4 sm:mb-0 sm:flex-col sm:h-full sm:w-full sm:rounded-tl-lg sm:rounded-bl-lg sm:rounded-tr-none sm:rounded-br-none [&_li]:h-[30px] p-1 px-2"
                    placeholder={"TabsHeader"}
                    indicatorProps={{
                      className: "bg-primary-300 shadow-none rounded-md",
                    }}
                  >
                    {menu.map((value) => (
                      <Tab
                        key={value}
                        value={value}
                        placeholder={"Tab"}
                        className="text-primary-100 sm:mt-1 font-sans font-bold text-[14px] p-0 md:p-1"
                      >
                        {value}
                      </Tab>
                    ))}
                  </TabsHeader>
                </div>
              </div>
            </div>
            <TabsBodyWithKey
              placeholder={"TabsBody"}
              className="w-full min-w-0 flex-1 order-2 sm:rounded-r-lg bg-primary-500 overflow-hidden pt-[10px] pr-2 pb-[10px] pl-0"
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
                  className="text-white font-bold p-0 w-full min-w-0 flex flex-col gap-0"
                >
                  <div className="">
                    {value === menu[0] &&
                      egoData.egoskills &&
                      egoData.egoCorSkills && (
                        <EgoSkills
                          EgoSkills={{
                            EgoSkill1s: [egoData.egoskills],
                            EgoSkill2s: [egoData.egoCorSkills],
                          }}
                          profileBaseImageUrl={egoData.zoomImage}
                          keywords={egoData.keyword}
                        />
                      )}
                    {value === menu[1] && egoData.passive && (
                      <EgoPassive Egodata={egoData.passive} keywords={egoData.keyword} />
                    )}
                    {value === menu[2] &&
                      (keywordInfo ? (
                        <Keyword keywords={egoData.keyword} />
                      ) : (
                        <div className="text-primary-200 text-center w-full my-8">
                          키워드가 없습니다.
                        </div>
                      ))}
                    {value === menu[3] && (
                      <UserReviewSection
                        targetType="ego"
                        targetId={numericId}
                        sortOrder={sortOrder}
                      />
                    )}
                  </div>
                </TabPanel>
              ))}
            </TabsBodyWithKey>
          </div>
        </div>
      </Tabs>
    </div>
  );
};

const TabsBodyWithKey = ({
  children,
  ...props
}: ComponentProps<typeof TabsBody>) => {
  const { state } = useTabs();
  return (
    <TabsBody key={state.active} {...props}>
      {children}
    </TabsBody>
  );
};

const LeftColumnLogo = ({ character }: { character: string }) => {
  const sinnerIdx = sinnersData.findIndex((s) => s.name === character);
  const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;
  const src = `/assets/profile/logo/${logoNumber}.webp`;
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 z-[1] hidden h-[274px] w-[274px] overflow-hidden sm:block">
      <Image
        src={src}
        alt=""
        fill
        sizes="274px"
        className="object-contain object-left-bottom opacity-40"
        unoptimized
      />
    </div>
  );
};

const EgoTabsHeaderRow = ({
  character,
  sortOrder,
  setSortOrder,
}: {
  character?: string;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
}) => {
  const { state } = useTabs();
  const active = state.active as string;

  const showSort = active === menu[3];
  const showSync = !showSort;
  const showRow = showSync || showSort;

  return (
    <div className={cn("flex flex-col w-full min-w-0 sm:bg-primary-450 shrink-0", showRow && "sm:h-[56px]")}>
      {showSync && (
        <>
          <div className="flex justify-end w-full min-w-0">
            <SyncButton character={character} />
          </div>
          <div className="h-0 sm:h-[4px] w-[10px] sm:bg-primary-500 self-end" />
        </>
      )}
      {showSort && (
        <>
          <div className="flex justify-end w-full min-w-0">
            <SortOrderButton sortOrder={sortOrder} setSortOrder={setSortOrder} />
          </div>
          <div className="h-0 sm:h-[4px] w-[10px] sm:bg-primary-500 self-end" />
        </>
      )}
    </div>
  );
};

export default EgoTabs;

