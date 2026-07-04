"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/ui/Tabs";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEgoDetail } from "@/api/detailApi";
import EgoInfoBox from "@/components/detail/ego/EgoInfoBox";
import EgoSkills from "@/components/detail/ego/EgoSkills";
import EgoPassive from "@/components/detail/ego/EgoPassive";
import Keyword from "@/components/detail/Keyword";
import ErrorMessage from "@/ui/ErrorMessage";
import { useSyncStore } from "@/zustand/useSyncStore";
import keyword_data from "@/constants/keyword.json";
import sinnersData from "@/constants/sinners.json";
import { cn } from "@/lib/utils";
import SyncButton from "@/components/detail/identity/identity-tab/SyncButton";
import SortOrderButton, {
  type SortOrder,
} from "@/components/detail/identity/identity-tab/SortOrderButton";
import UserReviewSection from "@/components/detail/review/UserReviewSection";
import { normalizeKeyword } from "@/utils/keywordHighlight";

const STALE_MS = 5 * 60 * 1000;

const menu = ["스킬", "패시브", "키워드", "유저 평가"] as const;

const EgoTabs = () => {
  const setSynchronization = useSyncStore((state) => state.setSynchronization);
  const [sortOrder, setSortOrder] = useState<SortOrder>("인기순");
  const [activeTab, setActiveTab] = useState<string>(menu[0]);

  useEffect(() => {
    return () => {
      setSynchronization(0);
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
      <div className="my-8 w-full text-center text-primary-200">
        <ErrorMessage
          title="잘못된 주소예요."
          message="에고 ID를 확인해 주세요."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-200" />
      </div>
    );
  }

  if (isError || !egoData) {
    return (
      <div className="my-8 w-full text-center text-primary-200">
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

  // 동기화 단계 수 (각 스킬 배열의 객체 수). 3개면 sync5(V)까지 노출.
  const syncCount = Math.max(
    egoData.egoskills?.length ?? 0,
    egoData.egoCorSkills?.length ?? 0
  );

  return (
    <div className="mb-8 overflow-visible">
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex w-full flex-col gap-2 overflow-visible sm:gap-4"
      >
        <div className="mt-4 flex flex-col items-center gap-2 lg:items-start">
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
          <div className="flex flex-col overflow-visible sm:flex-row sm:items-stretch sm:gap-0 sm:rounded-lg">
            <div className="relative order-1 flex w-full min-w-0 flex-col gap-1 overflow-hidden sm:min-h-0 sm:w-[144px] sm:flex-shrink-0 sm:flex-col-reverse sm:rounded-l-lg sm:bg-primary-500">
              {egoData.character && (
                <LeftColumnLogo character={egoData.character} />
              )}
              <div className="mt-1 flex w-full flex-col-reverse sm:mt-0 sm:flex sm:min-h-0 sm:w-[144px] sm:flex-1 sm:flex-col sm:items-start sm:gap-1 sm:bg-primary-450">
                <EgoTabsHeaderRow
                  active={activeTab}
                  character={egoData.character}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                  syncCount={syncCount}
                />
                <div
                  className="identity-tab-logo-bg bg-[length:120px_auto] bg-left-bottom bg-no-repeat sm:flex sm:min-h-0 sm:w-full sm:flex-1"
                  style={
                    {
                      "--identity-logo-bg": `url(/assets/profile/logo/${logoNumber}.webp)`,
                    } as CSSProperties
                  }
                >
                  <TabsList className="mb-4 w-full bg-primary-500 p-1 px-2 sm:mb-0 sm:h-full sm:min-h-0 sm:w-full sm:flex-1 sm:flex-col sm:rounded-bl-lg sm:rounded-br-none sm:rounded-tl-lg sm:rounded-tr-none">
                    {menu.map((value) => (
                      <TabsTrigger
                        key={value}
                        value={value}
                        className="relative h-[30px] flex-1 p-0 font-sans text-[14px] font-bold text-primary-100 sm:mt-1 sm:w-full sm:flex-none md:p-1"
                      >
                        {activeTab === value && (
                          <motion.span
                            layoutId="ego-tab-indicator"
                            className="absolute inset-0 rounded-md bg-primary-300"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 40,
                            }}
                          />
                        )}
                        <span className="relative z-10">{value}</span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              </div>
            </div>
            <div className="order-2 w-full min-w-0 flex-1 overflow-hidden bg-primary-500 pb-[10px] pl-0 pr-2 pt-[10px] sm:rounded-r-lg">
              {menu.map((value) => (
                <TabsContent
                  key={value}
                  value={value}
                  forceMount
                  className="flex w-full min-w-0 flex-col gap-0 p-0 font-bold text-white duration-200 data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2 data-[state=inactive]:hidden"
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
                      <EgoPassive
                        Egodata={egoData.passive}
                        keywords={egoData.keyword}
                      />
                    )}
                    {value === menu[2] &&
                      (keywordInfo ? (
                        <Keyword keywords={egoData.keyword} />
                      ) : (
                        <div className="my-8 w-full text-center text-primary-200">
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
                </TabsContent>
              ))}
            </div>
          </div>
        </div>
      </Tabs>
    </div>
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
  active,
  character,
  sortOrder,
  setSortOrder,
  syncCount,
}: {
  active: string;
  character?: string;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
  syncCount: number;
}) => {
  const showSort = active === menu[3];
  const showSync = !showSort;
  const showRow = showSync || showSort;

  return (
    <div
      className={cn(
        "flex w-full min-w-0 shrink-0 flex-col sm:bg-primary-450",
        showRow && "sm:h-[56px]"
      )}
    >
      {showSync && (
        <>
          <div className="flex w-full min-w-0 justify-end">
            <SyncButton character={character} syncCount={syncCount} />
          </div>
          <div className="h-0 w-[10px] self-end sm:h-[4px] sm:bg-primary-500" />
        </>
      )}
      {showSort && (
        <>
          <div className="flex w-full min-w-0 justify-end">
            <SortOrderButton
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
            />
          </div>
          <div className="h-0 w-[10px] self-end sm:h-[4px] sm:bg-primary-500" />
        </>
      )}
    </div>
  );
};

export default EgoTabs;
