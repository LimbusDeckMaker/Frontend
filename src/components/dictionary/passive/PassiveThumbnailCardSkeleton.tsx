import { Skeleton } from "@/ui/Skeleton";

/** PassiveThumbnailCard 로딩 자리표시 — 등급·이름 / 발동조건·자원·프로필 / 효과 텍스트 */
const PassiveThumbnailCardSkeleton = () => {
  return (
    <div className="space-y-2 rounded-lg bg-primary-500 px-10 py-4" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6 md:gap-10">
          <Skeleton className="h-5 w-[30px] shrink-0" />
          <div className="flex flex-col items-center gap-1.5">
            <Skeleton className="h-4 w-24 md:w-32" />
            <Skeleton className="h-3 w-14" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="size-[60px] shrink-0 rounded-full bg-primary-300" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
    </div>
  );
};

export default PassiveThumbnailCardSkeleton;
