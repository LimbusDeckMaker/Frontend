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
  /** 영상 재생 구간 시작(초, 정수) — 없으면 처음부터 */
  videoStart?: number;
  /** 영상 재생 구간 끝(초) — 없으면 영상 끝까지 */
  videoEnd?: number;
}

interface BannerProps extends BannerData {
  /** 첫 슬라이드 — LCP 이미지라 즉시 로드 */
  isPriority?: boolean;
  /** 현재 보이는 슬라이드 — 영상 재생 여부 */
  isActive: boolean;
}

/**
 * 메인 배너 한 장. 박스는 부모(BannerSection) 크기를 꽉 채우고, 이미지·영상은 cover로 잘라 맞춤.
 * 요소 크기·위치는 시안 기준 px에 `--u`를 곱해 사용 — 모바일 시안(390×475) / md 이상 시안(1920×1080).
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
  videoStart,
  videoEnd,
  isActive,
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

      {videoId && (
        <BannerVideo videoId={videoId} start={videoStart} end={videoEnd} isActive={isActive} />
      )}

      {/* 하단 그라데이션 */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.6)_70%,rgba(0,0,0,0.9)_90%,#000)]" />

      {/* 엠블럼 — 시안 mask(1198,550 674×528 r30) 안에 이미지(1167,526 687×621). 모바일 시안에는 없음 */}
      {emblemUrl && (
        <div className="absolute right-[calc(var(--u)*48)] top-[50.93%] pointer-events-none hidden h-[calc(var(--u)*528)] w-[calc(var(--u)*674)] select-none overflow-hidden rounded-[calc(var(--u)*30)] md:block">
          <Image
            src={emblemUrl}
            alt=""
            draggable={false}
            width={455}
            height={455}
            className="absolute left-[calc(var(--u)*-31)] top-[calc(var(--u)*-24)] h-[calc(var(--u)*621)] w-[calc(var(--u)*687)] max-w-none object-fill opacity-15"
          />
        </div>
      )}

      {/* 모바일: 타이틀이 배너 폭 안에서 줄바꿈되도록 좌우 20 */}
      <div className="absolute bottom-[calc(var(--u)*20.5)] left-[calc(var(--u)*20)] right-[calc(var(--u)*20)] md:bottom-[calc(var(--u)*78.5)] md:left-[calc(var(--u)*343)] md:right-auto">
        <h1 className="text-[calc(var(--u)*16)] leading-[1.375] tracking-[1.55em] text-primary-200 md:text-[calc(var(--u)*24)] md:leading-none">
          {title}
        </h1>
        {linkText && linkPath && (
          <Link
            href={linkPath}
            className="group mt-[calc(var(--u)*32)] block h-[calc(var(--u)*37)] w-[calc(var(--u)*158)] border border-primary-100/70 bg-primary-200/30 p-[calc(var(--u)*3)] md:mt-[calc(var(--u)*45)] md:h-[calc(var(--u)*76)] md:w-[calc(var(--u)*309)] md:p-[calc(var(--u)*4)]"
          >
            <span className="flex h-full w-full items-center justify-center whitespace-nowrap border border-primary-100 bg-[#070402] text-[calc(var(--u)*16)] text-primary-100 transition-colors duration-200 group-hover:bg-primary-300 md:text-[calc(var(--u)*34)]">
              {linkText}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Banner;
