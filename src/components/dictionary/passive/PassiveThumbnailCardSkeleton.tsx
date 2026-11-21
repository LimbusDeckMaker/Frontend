import { Skeleton } from "@/ui/Skeleton";

/** PassiveThumbnailCard 로딩 자리표시 — 이미지 영역 / 제목·발동조건 / 효과 텍스트·자원 */
const PassiveThumbnailCardSkeleton = () => {
  return (
    <div
      className="flex min-h-[160px] border border-primary-300 p-2.5 lg:min-h-[253px]"
      aria-hidden="true"
    >
      <Skeleton className="w-24 shrink-0 self-stretch rounded-none bg-primary-300 sm:w-36 lg:w-[341px]" />
      <div className="flex flex-1 flex-col gap-3 py-2 pl-4 pr-2 lg:gap-5 lg:py-6 lg:pl-6 lg:pr-8">
        <div className="flex justify-between gap-4">
          <Skeleton className="h-5 w-1/2 lg:h-6" />
          <Skeleton className="h-5 w-10 lg:h-6" />
        </div>
        <Skeleton className="h-3 w-full lg:h-4" />
        <Skeleton className="h-3 w-full lg:h-4" />
        <Skeleton className="h-3 w-3/4 lg:h-4" />
      </div>
    </div>
  );
};

export default PassiveThumbnailCardSkeleton;
