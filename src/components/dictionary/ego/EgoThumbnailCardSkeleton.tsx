import { Skeleton } from "@/ui/Skeleton";

/** EgoThumbnailCard 로딩 자리표시 — 캡슐형 프레임 */
const EgoThumbnailCardSkeleton = () => {
  return (
    <div
      className="aspect-[202/284] rounded-[9999px] border border-primary-300 px-[5.2%] py-[3.7%]"
      aria-hidden="true"
    >
      <Skeleton className="h-full w-full rounded-[9999px] bg-primary-300" />
    </div>
  );
};

export default EgoThumbnailCardSkeleton;
