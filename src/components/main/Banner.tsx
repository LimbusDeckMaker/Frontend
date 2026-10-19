import Link from "next/link";
import Image from "next/image";
import BannerVideo from "./BannerVideo";

export interface BannerData {
  /** 배경 이미지 (16:9) */
  imageUrl: string;
  /** 자간을 넓힌 하단 타이틀 */
  title: string;
  linkPath: string;
  linkText: string;
  /** 우측 하단에 옅게 깔리는 수감자 엠블럼 */
  emblemUrl?: string;
  /** 유튜브 videoId — 있으면 노출 1초 후 배경 이미지를 이 영상으로 전환 */
  videoId?: string;
}

interface BannerProps extends BannerData {
  /** 첫 슬라이드 — LCP 이미지라 즉시 로드 */
  isPriority?: boolean;
}

/**
 * 메인 배너 한 장. 박스는 부모(BannerSection) 크기를 꽉 채우고, 이미지·영상은 cover로 잘라 맞춤.
 * 요소 크기·위치는 시안(1920×1080) 기준 px에 `--u`(= 배너 폭 / 1920)를 곱해 사용.
 * `--u`와 container는 BannerSection에서 정의.
 */
const Banner = ({
  imageUrl,
  title,
  linkPath,
  linkText,
  emblemUrl,
  isPriority = false,
  videoId,
}: BannerProps) => {
  return (
    <div className="relative h-full w-full overflow-hidden bg-primary-500">
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="object-cover"
        sizes="(min-width: 1920px) 1920px, 100vw"
        loading={isPriority ? "eager" : "lazy"}
        fetchPriority={isPriority ? "high" : "auto"}
      />

      {videoId && <BannerVideo videoId={videoId} />}

      {/* 하단 그라데이션 */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.6)_70%,rgba(0,0,0,0.9)_90%,#000)]" />

      {/* 엠블럼 — 시안 mask(1198,550 674×528 r30) 안에 이미지(1167,526 687×621) */}
      {emblemUrl && (
        <div className="absolute right-[calc(var(--u)*48)] top-[50.93%] h-[calc(var(--u)*528)] w-[calc(var(--u)*674)] overflow-hidden rounded-[calc(var(--u)*30)]">
          <Image
            src={emblemUrl}
            alt=""
            width={455}
            height={455}
            className="absolute left-[calc(var(--u)*-31)] top-[calc(var(--u)*-24)] h-[calc(var(--u)*621)] w-[calc(var(--u)*687)] max-w-none object-fill opacity-15"
          />
        </div>
      )}

      <div className="absolute bottom-[12%] left-4 md:bottom-[calc(var(--u)*78.5)] md:left-[calc(var(--u)*343)]">
        {/* 모바일은 배너 아트 속 글자와 겹쳐 스크린리더 전용 */}
        <h1 className="sr-only leading-none text-primary-200 md:not-sr-only md:text-[calc(var(--u)*24)] md:tracking-[1.55em]">
          {title}
        </h1>
        {linkText && linkPath && (
          <Link
            href={linkPath}
            className="group block h-[calc(var(--u)*76)] w-[calc(var(--u)*309)] border border-primary-100/70 bg-primary-200/30 p-[calc(var(--u)*4)] md:mt-[calc(var(--u)*45)]"
          >
            <span className="flex h-full w-full items-center justify-center whitespace-nowrap border border-primary-100 bg-[#070402] text-[calc(var(--u)*34)] text-primary-100 transition-colors duration-200 group-hover:bg-primary-300">
              {linkText}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Banner;
