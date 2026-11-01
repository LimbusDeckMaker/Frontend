import Image from "next/image";
import type { ReactNode } from "react";
import BannerVideo from "./BannerVideo";
import BannerLinkButton from "./BannerLinkButton";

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
  /** 영상 재생 여부 — 슬라이드 이동이 끝나고 잠시 뒤 true(MainCarousel), 이동 중에는 false(이미지) */
  isActive: boolean;
  /** 버튼 줄 맨 오른쪽에 놓을 페이지 표시(BannerPageNav) — 슬라이드마다 자기 번호를 들고 함께 이동 */
  pageNav?: ReactNode;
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
  pageNav,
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

      {/*
        엠블럼 — 잘리지 않게 전체 노출(시안 mask 674×528 크롭 제거), 정사각 원본 비율 유지.
        시안 이미지 오른쪽 끝(1854)·mask 하단(1078)에 맞춰 우하단 고정. 높이는 시안 621, 배너가 낮으면 배너 높이에 맞춰 축소.
        모바일 시안에는 없음
      */}
      {emblemUrl && (
        <Image
          src={emblemUrl}
          alt=""
          draggable={false}
          width={455}
          height={455}
          className="pointer-events-none absolute bottom-[calc(var(--u)*2)] right-[calc(var(--u)*66)] hidden h-[min(calc(var(--u)*621),calc(100%-var(--u)*4))] w-auto max-w-none select-none object-contain opacity-15 md:block"
        />
      )}

      {/* 모바일: 타이틀이 배너 폭 안에서 줄바꿈되도록 좌우 20. md 이상: 시안 폭 1236 가운데 정렬(--u 최소값에 걸려도 가운데 유지되게 translate), padding-bottom 30(BannerScrollIcon과 동일) */}
      <div className="absolute bottom-[calc(var(--u)*20.5)] left-[calc(var(--u)*20)] right-[calc(var(--u)*20)] md:bottom-[calc(var(--u)*78.5)] md:pb-[calc(var(--u)*30)] md:left-1/2 md:right-auto md:w-[calc(var(--u)*1236)] md:-translate-x-1/2">
        <h1 className="text-[calc(var(--u)*16)] leading-[1.375] tracking-[1.55em] text-primary-200 md:text-[calc(var(--u)*24)] md:leading-none">
          {title}
        </h1>
        {/* 버튼 줄 — 왼쪽 도감 버튼, 맨 오른쪽(타이틀 폭 끝) 페이지 표시 */}
        {((linkText && linkPath) || pageNav) && (
          <div className="mt-[calc(var(--u)*32)] flex items-center md:mt-[calc(var(--u)*45)]">
            {linkText && linkPath && (
              <BannerLinkButton href={linkPath}>{linkText}</BannerLinkButton>
            )}
            {/* md 시안: 페이지 글자가 버튼 중심보다 5 위 */}
            {pageNav && (
              <div className="ml-auto md:-translate-y-[calc(var(--u)*5)]">{pageNav}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Banner;
