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
import { useEffect, useState, useCallback } from "react";
import useStore from "@/zustand/store";
import SyncButton from "./syncButton";
import SortOrderButton, { type SortOrder } from "./sortOrderButton";
import UserReviewCard from "./UserReviewCard";
import ReviewInput from "./ReviewInput";
import { useQuery } from "@tanstack/react-query";
import { getIdentityDetail } from "@/api/detailAPI";
import type { Post } from "@/types/index";
import IdentityInfoBox from "@/components/detail/identity/IdentityBox/IdentityInfoBox";
import IdentitySkills from "@/components/detail/identity/IdentitySkills";
import IdentityPassive from "@/components/detail/identity/IdentityPassive";
import Keyword from "@/components/detail/Keyword";
// import DetailImage from "@/components/detail/DetailImage";
import ErrorMessage from "@/ui/ErrorMessage";
import keyword_data from "@/constants/keyword.json";
import sinnersData from "@/constants/sinners.json";
import { cn } from "@/lib/utils";
import { normalizeKeyword } from "@/utils/keywordHighlight";

const STALE_MS = 24 * 60 * 60 * 1000; // 24시간

const EXAMPLE_POSTS: Post[] = [
  {
    id: "example-1",
    content:
      "3티어 광기 인격 중에서는 정말 손에 꼽을 정도로 좋습니다. 광기 누적이 빠르고 패시브 발동 조건도 까다롭지 않아서 초보자에게도 추천해요. 다만 후반 시너지가 살짝 아쉬운 편.",
    likes: 142,
    isLiked: false,
    created_at: "2026-05-20T09:30:00Z",
    author: {
      id: "user-1",
      username: "단테헤어샵",
      avatar_url: null,
    },
    isOwner: false,
  },
  {
    id: "example-2",
    content:
      "출혈 덱에 넣어보니 미친 듯이 강해요. 2스킬 코인 보정 덕분에 합 싸움도 안정적이고, 패시브로 동료 출혈까지 챙겨주니 파티 기여도가 높습니다. 시즌 6 인격 중 최고 가성비.",
    likes: 87,
    isLiked: true,
    created_at: "2026-05-15T14:12:00Z",
    author: {
      id: "user-2",
      username: "히스클리프광신도",
      avatar_url: null,
    },
    isOwner: false,
  },
  {
    id: "example-3",
    content:
      "그림은 예쁜데 성능은 평범합니다. 동일 키워드의 다른 인격이 너무 강해서 자리잡기가 애매해요. 컬렉션용으로는 추천, 실전용으로는 비추.",
    likes: 34,
    isLiked: false,
    created_at: "2026-05-10T20:45:00Z",
    author: {
      id: "user-3",
      username: "이상_지망생",
      avatar_url: null,
    },
    isOwner: false,
  },
  {
    id: "example-4",
    content:
      "거울던전 4층에서 정말 잘 써먹었습니다. 광역 공격이 강력해서 군중 정리에 최적이고, 방어 스킬 회피율도 높아요. 다만 단일 보스전에서는 다른 인격을 쓰는 게 나을 듯합니다.",
    likes: 56,
    isLiked: false,
    created_at: "2026-05-05T11:00:00Z",
    author: {
      id: "user-4",
      username: "거울장인",
      avatar_url: null,
    },
    isOwner: true,
  },
];

const IdentityTabs = () => {
  const setSynchronization = useStore((state) => state.setSynchronizationState);
  const [sortOrder, setSortOrder] = useState<SortOrder>("인기순");
  const [posts, setPosts] = useState<Post[]>(EXAMPLE_POSTS);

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

  const fetchPosts = useCallback(async () => {
    if (!idValid) return;
    const res = await fetch(`/api/posts?identity_id=${numericId}`);
    if (res.ok) setPosts(await res.json());
  }, [numericId, idValid]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const {
    data: identityData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["identityDetail", numericId] as const,
    queryFn: () => getIdentityDetail(numericId),
    enabled: idValid,
    staleTime: STALE_MS,
  });

  if (!idValid) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage title="잘못된 주소예요." message="인격 ID를 확인해 주세요." />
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

  if (isError) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  const keywordInfo = identityData?.keyword.some((kw: string) => {
    const normalizedKw = normalizeKeyword(kw);
    return keyword_data.some(
      (item) => normalizeKeyword(item.name) === normalizedKw && item.content
    );
  });

  const identitySkills = identityData
    ? [
      identityData.identitySkill1s,
      identityData.identitySkill2s,
      identityData.identitySkill3s,
      identityData.identityDefSkills,
    ]
    : [];

  const sinnerIdx = identityData?.character
    ? sinnersData.findIndex((s) => s.name === identityData.character)
    : -1;
  const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;

  return (
    <div className="mb-8 overflow-visible">
      <Tabs value="스킬" orientation="horizontal" className="flex flex-col w-full gap-2 sm:gap-4 overflow-visible">
        <div className="flex flex-col lg:items-start items-center gap-2 mt-4">
          {identityData && (
            <IdentityInfoBox
              character={identityData.character}
              name={identityData.name || identityData.nameEn}
              beforeImage={identityData.beforeImage}
              beforeZoomImage={identityData.beforeZoomImage}
              afterImage={identityData.afterImage}
              afterZoomImage={identityData.afterZoomImage}
              afterProfileImage={identityData.afterProfileImage}
              affiliation={identityData.affiliation}
              grade={identityData.grade}
              season={identityData.season}
              releaseDate={identityData.releaseDate}
              obtainingMethod={identityData.obtainingMethod}
              resistance={identityData.resistance}
              status={identityData.status}
            />
          )}
        </div>
        <div className="w-full overflow-visible">
          <div className="flex flex-col sm:flex-row sm:items-stretch sm:gap-0 sm:rounded-lg overflow-visible">
            <div className="relative w-full sm:w-[144px] sm:flex-shrink-0 sm:min-h-0 flex flex-col gap-1 order-1 sm:flex-col-reverse min-w-0 sm:rounded-l-lg overflow-hidden sm:bg-primary-500">
              {identityData?.character && (
                <LeftColumnLogo character={identityData.character} />
              )}
              <div className="w-full mt-1 sm:mt-0 sm:w-[144px] flex flex-col-reverse sm:flex-1 sm:flex sm:flex-col sm:min-h-0 sm:gap-1 sm:bg-primary-450 sm:items-start">
                <TabsHeaderRow
                  character={identityData?.character}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                />
                <div
                  className="sm:flex-1 sm:min-h-0 sm:w-full sm:flex [&>nav]:sm:flex-1 [&>nav]:sm:min-h-0 [&>nav]:sm:w-full [&>nav]:sm:h-full bg-no-repeat bg-left-bottom bg-[length:120px_auto] identity-tab-logo-bg"
                  style={
                    {
                      "--identity-logo-bg": `url(/assets/profile/logo/${logoNumber}.webp)`,
                    } as React.CSSProperties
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
                    {value === "스킬" && (
                      <IdentitySkills
                        identitySkills={identitySkills}
                        beforeImage={identityData?.beforeImage}
                        characterNameEn={identityData?.characterNameEn}
                        identityNameEn={
                          identityData?.identityNameEn ?? identityData?.nameEn
                        }
                        keywords={identityData?.keyword ?? []}
                      />
                    )}
                    {value === "패시브" && identityData && (
                      <IdentityPassive
                        identityPassives={identityData.identityPassives}
                        keywords={identityData.keyword}
                      />
                    )}
                    {value === "키워드" &&
                      (keywordInfo && identityData ? (
                        <Keyword keywords={identityData.keyword} />
                      ) : (
                        <div className="text-primary-200 text-center w-full my-8">
                          키워드가 없습니다.
                        </div>
                      ))}
                    {value === "유저 평가" && (
                      <div className="flex flex-col gap-2.5 sm:gap-[15px] px-2 sm:px-3 py-2">
                        <ReviewInput identityId={numericId} onPosted={fetchPosts} />
                        {posts.length === 0 ? (
                          <p className="text-primary-200 text-center text-sm py-4">
                            아직 리뷰가 없습니다. 첫 번째 리뷰를 남겨보세요!
                          </p>
                        ) : (
                          posts.map((post) => (
                            <UserReviewCard
                              key={post.id}
                              post={post}
                              onLikeToggle={(toggledId, likes, isLiked) =>
                                setPosts((prev) =>
                                  prev.map((p) =>
                                    p.id === toggledId ? { ...p, likes, isLiked } : p
                                  )
                                )
                              }
                            />
                          ))
                        )}
                      </div>
                    )}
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
            </TabsBodyWithKey>
          </div>
        </div>
      </Tabs>
    </div>
  );
};

const menu = ["스킬", "패시브", "키워드", "유저 평가"]; // 인격사용법 - 일단 숨김

/** TabsBody에 key를 주입해 탭 전환 시 애니메이션 상태를 초기화 (빠른 탭 전환 시 꼬임 방지) */
const TabsBodyWithKey = ({
  children,
  ...props
}: React.ComponentProps<typeof TabsBody>) => {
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

const TabsHeaderRow = ({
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

  const showSync =
    active === "스킬" || active === "패시브" || active === "키워드";
  const showSort = active === "유저 평가";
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

export default IdentityTabs;
