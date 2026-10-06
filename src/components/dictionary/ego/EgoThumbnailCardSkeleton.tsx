import { Skeleton } from "@/ui/Skeleton";

/** EgoThumbnailCard 로딩 자리표시 — 등급 + 이름 2줄 + 겹친 원형 이미지 2개 */
const EgoThumbnailCardSkeleton = () => {
  return (
    <div className="relative h-fit rounded-lg bg-primary-500 p-[10px]" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="mx-auto w-14 md:w-20 lg:w-16 xl:w-20">
          <Skeleton className="h-4 w-full md:h-6 lg:h-4 xl:h-6" />
        </div>
        <div className="flex h-6 w-full flex-col items-center justify-center gap-1 sm:h-10">
          <Skeleton className="h-2 w-2/3 sm:h-3" />
          <Skeleton className="h-2 w-1/3 sm:h-3" />
        </div>
      </div>
      <div className="flex w-full justify-center">
        <Skeleton className="relative z-10 -mr-5 aspect-square w-1/2 rounded-full bg-primary-300" />
        <Skeleton className="relative z-20 aspect-square w-1/2 rounded-full bg-primary-300" />
      </div>
    </div>
  );
};

export default EgoThumbnailCardSkeleton;
