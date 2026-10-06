import { Skeleton } from "@/ui/Skeleton";

const TAB_COUNT = 4;
const DESCRIPTION_LINE_WIDTHS = ["w-full", "w-11/12", "w-4/5"];

interface DetailTabsSkeletonProps {
  /** 스킬 카드 개수 — 인격 4(스킬 3 + 수비), 에고 2(일반 + 침식) */
  skillCardCount: number;
}

/** IdentityTabs / EgoTabs 로딩 중 레이아웃을 그대로 흉내내는 스켈레톤 */
const DetailTabsSkeleton = ({ skillCardCount }: DetailTabsSkeletonProps) => {
  return (
    <div
      className="mb-8 overflow-visible"
      role="status"
      aria-busy="true"
      aria-label="불러오는 중"
    >
      <div className="flex w-full flex-col gap-2 sm:gap-4">
        <div className="mt-4 w-full rounded-md bg-primary-500">
          <InfoBoxSkeleton />
        </div>
        <div className="flex w-full flex-col sm:flex-row sm:items-stretch">
          <div className="flex w-full gap-1 rounded-md bg-primary-500 p-1 px-2 sm:w-[144px] sm:flex-shrink-0 sm:flex-col sm:rounded-l-lg sm:rounded-r-none sm:pt-[60px]">
            {Array.from({ length: TAB_COUNT }, (_, index) => (
              <Skeleton
                key={index}
                className="h-[30px] flex-1 bg-primary-300 sm:flex-none"
              />
            ))}
          </div>
          <div className="mt-2 flex min-w-0 flex-1 flex-col gap-2 rounded-md bg-primary-500 py-[10px] pl-2 pr-2 sm:mt-0 sm:rounded-l-none sm:rounded-r-lg sm:pl-0">
            {Array.from({ length: skillCardCount }, (_, index) => (
              <SkillCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/** IdentityInfoBox / EgoInfoBox — lg 미만은 좌우 2열, lg 이상은 이미지 70% + 정보 30% */
const InfoBoxSkeleton = () => (
  <>
    <div className="flex w-full flex-row items-stretch gap-4 p-3 lg:hidden">
      <div className="flex w-[40%] min-w-0 shrink-0 flex-col gap-2">
        <Skeleton className="aspect-square max-h-40 w-full bg-primary-300" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-6 w-1/2" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    </div>
    <div className="hidden w-full flex-row items-stretch lg:flex">
      <Skeleton className="h-96 w-[70%] rounded-r-none bg-primary-300" />
      <div className="flex w-[30%] flex-none flex-col gap-3 px-5 py-8">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-7 w-1/2" />
        <div className="mt-auto flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  </>
);

/** IdentitySkillCard / EgoSkillCard — 제목·스펙 줄 + 효과 설명 */
const SkillCardSkeleton = () => (
  <div className="flex flex-col gap-3 rounded-lg bg-primary-450 px-4 py-4 sm:px-5">
    <Skeleton className="h-6 w-1/2 bg-primary-300" />
    <Skeleton className="h-3 w-2/3" />
    <div className="flex flex-col gap-2">
      {DESCRIPTION_LINE_WIDTHS.map((width) => (
        <Skeleton key={width} className={`h-3 ${width}`} />
      ))}
    </div>
  </div>
);

export default DetailTabsSkeleton;
