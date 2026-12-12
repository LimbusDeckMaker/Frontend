import { Skeleton } from "@/ui/Skeleton";

/** IdentityThumbnailCard 로딩 자리표시 — 세로 포스터 프레임 */
const IdentityThumbnailCardSkeleton = () => {
  return (
    <div
      className="aspect-[202/284] border border-primary-300 px-[5.2%] py-[3.7%]"
      aria-hidden="true"
    >
      <Skeleton className="h-full w-full rounded-[1px] bg-primary-300" />
    </div>
  );
};

export default IdentityThumbnailCardSkeleton;
