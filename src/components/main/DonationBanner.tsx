import { cn } from "@/lib/utils";

interface DonationBannerProps {
  className?: string;
}

const DONATION_LINK = "https://buymeacoffee.com/breadandsoup";

/**
 * 후원 배너 — 문구 + "수프 한 잔 하기" 버튼.
 * 시안 비율(460×170)을 유지하고, 너비(className으로 지정)에 비례해 cqw 단위로 스케일된다.
 */
const DonationBanner = ({ className }: DonationBannerProps) => {
  return (
    <div className={cn("w-full max-w-[460px] [container-type:inline-size]", className)}>
      <div className="flex aspect-[460/170] flex-col justify-between font-pretendard-regular">
        <p className="whitespace-nowrap pt-[0.87cqw] text-[8.04cqw] leading-none tracking-[0.045em] text-primary-200">
          단테의 빵과 수프 운영을 돕는,
        </p>
        <a
          href={DONATION_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto flex h-[16.74cqw] w-[67.39cqw] items-center justify-center border border-primary-100/70 bg-primary-200/30 px-[0.87cqw] pb-[0.87cqw] pt-[1.09cqw] transition-colors hover:bg-primary-200/50"
        >
          <span className="flex h-full w-full items-center justify-center whitespace-nowrap border border-primary-100 bg-[#070402] text-[8.04cqw] leading-none tracking-[0.045em] text-primary-100">
            수프 한 잔 하기
          </span>
        </a>
      </div>
    </div>
  );
};

export default DonationBanner;
