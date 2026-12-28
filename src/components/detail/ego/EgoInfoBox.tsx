"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { resolveEgoArtImageUrl } from "@/utils/egoCdnImage";
import EgoDetail from "./EgoDetail";
import { trackEvent } from "@/lib/analytics";

/** 에고 상세·크게보기 — 원본이 정사각+거친 원형 알파일 때 흰 코너 숨김. 기본: 검정 패딩 링 + primary-300 테두리 + 살짝 확대 클립. modal: 패딩/배경 검정 링 없음. */
function EgoDetailCircularArt({
  src,
  alt,
  className,
  priority,
  quality = 88,
  variant = "default",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  quality?: number;
  variant?: "default" | "modal";
}) {
  const isModal = variant === "modal";
  return (
    <div
      className={cn(
        "relative aspect-square rounded-full",
        isModal ? "p-0" : "bg-black p-[5px]",
        className
      )}
    >
      <div
        className={cn(
          "relative box-border h-full w-full rounded-full border-[4px] border-primary-300",
          isModal ? "bg-transparent" : "bg-black"
        )}
      >
        <div
          className={cn(
            "relative h-full w-full overflow-hidden rounded-full",
            isModal ? "bg-transparent" : "bg-black"
          )}
        >
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 1024px) 45vw, min(70vw, 640px)"
              quality={quality}
              priority={priority}
              className="scale-[1.15] object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-center font-sans text-2xs text-primary-100 sm:text-sm">
              이미지 준비중
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface EgoInfoBoxProps {
  character: string;
  name: string;
  zoomImage: string | null;
  corImage: string | null;
  grade: string;
  season: number;
  resistance: string[];
  releaseDate: string;
  obtainingMethod: string;
  cost: number[];
}

const EgoInfoBox = ({
  character,
  name,
  zoomImage,
  corImage,
  grade,
  season,
  resistance,
  releaseDate,
  obtainingMethod,
  cost,
}: EgoInfoBoxProps) => {
  /** 일러스트 침식(IV) 여부 — 하단 스킬 동기화(SyncButton)와 별도 */
  const [corrosionSync, setCorrosionSync] = useState(0);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const isIv = corrosionSync === 1;
  const baseArtUrl = zoomImage?.trim() || corImage?.trim() || "";
  const boxImageSrc = resolveEgoArtImageUrl(baseArtUrl, isIv);

  useEffect(() => {
    if (!profileModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [profileModalOpen]);

  const openProfileModal = () => {
    // 열린 뒤에도 뒤쪽 버튼에 포커스가 남아 Enter로 다시 눌릴 수 있다
    if (profileModalOpen) return;
    setProfileModalOpen(true);
    trackEvent("detail_image_open");
  };

  const toggleCorrosion = () => {
    setCorrosionSync(isIv ? 0 : 1);
    trackEvent("detail_image_switch", { image_state: isIv ? "awakening" : "corrosion" });
  };

  return (
    <div className="w-full rounded-md bg-primary-500 text-white">
      <div className="relative flex h-auto w-full flex-col items-center gap-2 px-1 lg:px-0">
        <div className="w-full p-3 lg:p-0">
          <div className="flex w-full flex-row items-stretch gap-4 lg:hidden">
            <div className="flex w-[40%] min-w-0 shrink-0 flex-col">
              <button
                type="button"
                onClick={openProfileModal}
                className="flex w-full cursor-pointer justify-center border-0 bg-transparent p-0"
                aria-label="Open enlarged ego art"
              >
                <EgoDetailCircularArt
                  key={`ego-mobile-${corrosionSync}-${boxImageSrc}`}
                  src={boxImageSrc}
                  alt=""
                  className="mx-auto w-[min(100%,10rem)]"
                  quality={85}
                />
              </button>
              <button
                type="button"
                onClick={openProfileModal}
                className="flex h-4 w-full cursor-pointer items-center justify-center rounded-b-md bg-primary-300 text-center font-sans text-[0.5rem] text-white"
              >
                크게보기
              </button>
              <div className="mt-2 w-full text-start font-sans text-2xs text-white md:text-sm">
                <p className="break-words">
                  <span className="text-primary-100">시즌 </span>: {season}
                </p>
                <p className="break-words">
                  <span className="text-primary-100">출시시기 </span>:{" "}
                  {releaseDate}
                </p>
              </div>
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between">
              <div className="flex shrink-0 flex-col gap-1.5">
                <Image
                  src={`/assets/common/${grade}.webp`}
                  alt="grade"
                  className="h-5 w-auto max-w-none object-contain object-left md:h-8"
                  width={200}
                  height={72}
                  quality={10}
                  loading="lazy"
                  style={{ width: "auto" }}
                />
                <div className="mt-1 flex w-full min-w-0 flex-col gap-0">
                  <p className="w-full break-words text-start font-sans text-xl font-bold leading-tight text-primary-100 md:text-2xl lg:font-sansBold">
                    {name}
                  </p>
                  <p className="font-sans text-xl font-bold leading-tight text-primary-100 md:text-2xl lg:font-sansBold">
                    {character}
                  </p>
                </div>
              </div>
              <div className="w-full min-w-0 shrink-0">
                <EgoDetail
                  resistance={resistance}
                  cost={cost}
                  season={season}
                  releaseDate={releaseDate}
                  obtainingMethod={obtainingMethod}
                  omitSeasonRelease
                  embeddedInInfoColumn
                />
              </div>
            </div>
          </div>

          <div className="hidden lg:flex lg:w-full lg:flex-row lg:items-stretch lg:gap-0">
            <div className="relative w-[70%] min-w-0 overflow-hidden rounded-l-md">
              <button
                type="button"
                onClick={openProfileModal}
                className="relative z-0 flex w-full cursor-pointer items-center justify-center border-0 bg-transparent px-4 py-6"
                aria-label="Open enlarged ego art"
              >
                <EgoDetailCircularArt
                  key={`ego-desktop-${corrosionSync}-${boxImageSrc}`}
                  src={boxImageSrc}
                  alt=""
                  className="mx-auto w-[min(100%,22rem)]"
                  quality={85}
                />
              </button>
              <div
                className="absolute bottom-0 left-0 z-10 flex w-fit max-w-full flex-row flex-wrap items-center gap-1.5 overflow-hidden rounded-tr-md bg-primary-500 p-1.5 sm:gap-2 sm:p-2 md:gap-2 md:p-2.5 lg:gap-2.5 lg:p-3"
                role="group"
                aria-label="침식 및 크게보기"
              >
                <span className="whitespace-nowrap font-sans text-xs text-primary-100">
                  침식
                </span>
                <button
                  type="button"
                  onClick={toggleCorrosion}
                  aria-pressed={isIv}
                  aria-label={isIv ? "침식 IV" : "침식 III"}
                  className="flex size-[17px] shrink-0 items-center justify-center rounded-full border-2 border-primary-300 bg-primary-300 transition-opacity hover:opacity-90"
                >
                  {isIv ? (
                    <span className="size-1.5 rounded-full bg-primary-100" />
                  ) : null}
                </button>
                <button
                  type="button"
                  onClick={openProfileModal}
                  className="flex w-fit cursor-pointer items-center justify-center rounded-md bg-primary-300 px-2 py-1 font-sans text-xs text-primary-100 transition-opacity hover:opacity-95 sm:px-2.5 sm:py-1.5 md:px-3 md:py-2"
                >
                  크게보기
                </button>
              </div>
            </div>
            <div className="flex w-[30%] min-w-0 flex-none flex-col gap-2 pb-8 pl-5 pr-5 pt-8">
              <Image
                src={`/assets/common/${grade}.webp`}
                alt="grade"
                className="h-5 w-auto max-w-none object-contain object-left md:h-8"
                width={200}
                height={72}
                quality={10}
                loading="lazy"
                style={{ width: "auto" }}
              />
              <div className="mt-1 flex w-full min-w-0 flex-col gap-0">
                <p className="w-full break-words text-start font-sans text-xl font-bold leading-tight text-primary-100 md:text-2xl lg:font-sansBold">
                  {name}
                </p>
                <p className="font-sans text-xl font-bold leading-tight text-primary-100 md:text-2xl lg:font-sansBold">
                  {character}
                </p>
              </div>
              <div className="mt-auto">
                <EgoDetail
                  resistance={resistance}
                  cost={cost}
                  season={season}
                  releaseDate={releaseDate}
                  obtainingMethod={obtainingMethod}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {profileModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Ego art"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full flex-col items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex w-full items-center justify-center">
              <EgoDetailCircularArt
                key={`ego-modal-${corrosionSync}-${boxImageSrc}`}
                variant="modal"
                src={boxImageSrc}
                alt=""
                className="h-[min(78vh,92vw)] w-[min(78vh,92vw)]"
                quality={100}
                priority
              />
            </div>
            <div className="flex w-full max-w-3xl flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={toggleCorrosion}
                className="flex h-12 w-36 shrink-0 items-center justify-center rounded-md bg-primary-300 font-sansBold text-xl text-white"
              >
                전환
              </button>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md bg-primary-300 font-sansBold text-xl text-white"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default EgoInfoBox;
