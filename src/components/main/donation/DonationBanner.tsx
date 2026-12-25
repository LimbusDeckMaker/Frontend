"use client";

import { cn } from "@/lib/utils";
import { useSectionView } from "@/hooks/useSectionView";

interface DonationBannerProps {
  className?: string;
}

const DONATION_LINK = "https://buymeacoffee.com/breadandsoup";

/**
 * 후원 배너 — 문구 + "수프 한 잔 하기" 버튼. 너비(className으로 지정)에 비례해 cqw 단위로 스케일된다.
 * - 모바일: 시안(390px)의 콘텐츠 폭 350 기준 — 문구 16, 버튼 158×37, 둘 다 오른쪽 정렬.
 *   문구는 뒤로 지나가는 shape 가로선을 페이지 배경색으로 가림(왼쪽 여백 8).
 * - md 이상: 시안 비율(460×170) 유지 — 문구 왼쪽, 버튼 오른쪽 아래.
 */
const DonationBanner = ({ className }: DonationBannerProps) => {
  const sectionRef = useSectionView<HTMLDivElement>("donation");

  return (
    <div ref={sectionRef} className={cn("w-full [container-type:inline-size]", className)}>
      <div className="flex flex-col items-end font-pretendard-regular md:aspect-[460/170] md:items-stretch md:justify-between">
        <p className="whitespace-nowrap bg-primary-500 pl-[2.286cqw] text-[4.571cqw] leading-none tracking-[0.045em] text-primary-200 md:bg-transparent md:pl-0 md:pt-[0.87cqw] md:text-[8.04cqw]">
          단테의 빵과 수프 운영을 돕는,
        </p>
        <a
          href={DONATION_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto mt-[6.571cqw] flex h-[10.571cqw] w-[45.143cqw] items-center justify-center border border-primary-100/70 bg-primary-200/30 p-[0.857cqw] transition-colors hover:bg-primary-200/50 md:mt-0 md:h-[16.74cqw] md:w-[67.39cqw] md:px-[0.87cqw] md:pb-[0.87cqw] md:pt-[1.09cqw]"
        >
          <span className="flex h-full w-full items-center justify-center whitespace-nowrap border border-primary-100 bg-[#070402] text-[4.571cqw] leading-none tracking-[0.045em] text-primary-100 md:text-[8.04cqw]">
            수프 한 잔 하기
          </span>
        </a>
      </div>
    </div>
  );
};

export default DonationBanner;
