import { Skeleton } from "@/ui/Skeleton";

/** IdentityThumbnailCard 로딩 자리표시 — 등급 + 이름 2줄 + 16:9 이미지 */
const IdentityThumbnailCardSkeleton = () => {
  return (
    <div className="rounded-lg bg-primary-500 p-[10px]" aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-7 w-10 shrink-0" />
        <div className="flex h-6 w-full flex-col items-center justify-center gap-1 sm:h-10">
          <Skeleton className="h-2 w-2/3 sm:h-3" />
          <Skeleton className="h-2 w-1/3 sm:h-3" />
        </div>
      </div>
      <Skeleton className="mt-1 aspect-video w-full rounded-lg bg-primary-300" />
    </div>
  );
};

export default IdentityThumbnailCardSkeleton;
