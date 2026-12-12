import { Skeleton } from "@/ui/Skeleton";

/** PassiveThumbnailCard 로딩 자리표시 — 모바일: 이미지 / 이름 / 효과 텍스트 세로, PC: 이미지 · 제목·발동조건 · 효과 텍스트 가로 */
const PassiveThumbnailCardSkeleton = () => {
  return (
    <div
      className="flex min-h-[400px] flex-col border border-primary-300 p-1 lg:min-h-[253px] lg:flex-row lg:p-2.5"
      aria-hidden="true"
    >
      <Skeleton className="aspect-[162/50.5] w-full shrink-0 rounded-none bg-primary-300 lg:aspect-auto lg:w-[341px] lg:self-stretch" />
      <div className="flex flex-1 flex-col gap-3 px-[11px] pt-5 lg:gap-5 lg:py-6 lg:pl-6 lg:pr-8">
        <div className="flex justify-between gap-4">
          <Skeleton className="h-5 w-1/2 lg:h-6" />
          <Skeleton className="hidden h-5 w-10 lg:block lg:h-6" />
        </div>
        <Skeleton className="h-3 w-full lg:h-4" />
        <Skeleton className="h-3 w-full lg:h-4" />
        <Skeleton className="h-3 w-3/4 lg:h-4" />
      </div>
    </div>
  );
};

export default PassiveThumbnailCardSkeleton;
