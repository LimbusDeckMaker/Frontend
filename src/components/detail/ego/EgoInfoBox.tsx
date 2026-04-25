"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { resolveEgoArtImageUrl } from "@/utils/egoCdnImage";
import EgoDetail from "./EgoDetail";

interface EgoInfoBoxProps {
  character: string;
  name: string;
  zoomImage: string;
  corImage: string;
  grade: string;
  season: number;
  resistance: string[];
  releaseDate: string;
  obtainingMethod: string;
  cost: number[];
}

/** 가장자리는 순검정(#000), 중앙부는 이전과 같은 소프트 비네트만(위 레이어가 투명이면 그대로 보임). */
function EgoArtEdgeVignette({ roundedClassName }: { roundedClassName?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-[1]",
        roundedClassName
      )}
      style={{
        background: [
          "linear-gradient(to bottom, #000 0%, transparent 12%)",
          "linear-gradient(to top, #000 0%, transparent 12%)",
          "linear-gradient(to right, #000 0%, transparent 12%)",
          "linear-gradient(to left, #000 0%, transparent 12%)",
          "radial-gradient(ellipse 72% 72% at 0% 0%, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.28) 38%, transparent 58%)",
          "radial-gradient(ellipse 72% 72% at 100% 0%, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.28) 38%, transparent 58%)",
          "radial-gradient(ellipse 72% 72% at 0% 100%, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.28) 38%, transparent 58%)",
          "radial-gradient(ellipse 72% 72% at 100% 100%, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.28) 38%, transparent 58%)",
          "radial-gradient(ellipse 105% 105% at 50% 50%, rgb(0 0 0 / 0) 28%, rgb(0 0 0 / 0.14) 58%, rgb(0 0 0 / 0.58) 100%)",
        ].join(", "),
        boxShadow: "inset 0 0 60px 32px rgb(0 0 0 / 0.32)",
      }}
      aria-hidden
    />
  );
}

function EgoArtFrame({
  children,
  className,
  roundedClassName,
}: {
  children: ReactNode;
  className?: string;
  roundedClassName?: string;
}) {
  return (
    <div
      className={cn("relative overflow-hidden", roundedClassName, className)}
    >
      {children}
      <EgoArtEdgeVignette roundedClassName={roundedClassName} />
    </div>
  );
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

  const toggleCorrosion = () => {
    setCorrosionSync((v) => (v === 1 ? 0 : 1));
  };

  return (
    <div className="bg-primary-500 text-white w-full rounded-md">
      <div className="w-full h-auto px-1 lg:px-0 gap-2 flex flex-col items-center relative">
        <div className="w-full flex flex-row items-start lg:items-stretch justify-start gap-4 lg:gap-0 p-3 lg:p-0">
          <div className="w-2/5 min-w-0 lg:w-[70%] flex flex-col">
            <div className="flex flex-col lg:hidden">
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
                aria-label="Open enlarged ego art"
              >
                <EgoArtFrame roundedClassName="rounded-tl-md">
                  <Image
                    key={`ego-mobile-${corrosionSync}-${boxImageSrc}`}
                    src={boxImageSrc}
                    alt=""
                    className="relative z-0 w-full h-auto max-h-40 object-cover"
                    width={1024}
                    height={1024}
                    quality={1}
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL="/images/placeholder.jpg"
                    sizes="(max-width: 768px) 100vw, 512px"
                  />
                </EgoArtFrame>
              </button>
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="flex h-4 w-full cursor-pointer items-center justify-center rounded-b-md bg-primary-300 text-center font-sans text-[0.5rem] text-white"
              >
                크게보기
              </button>
            </div>

            <div className="relative hidden w-full overflow-hidden rounded-l-md lg:block">
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="relative z-0 block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
                aria-label="Open enlarged ego art"
              >
                <EgoArtFrame roundedClassName="rounded-l-md">
                  <Image
                    key={`ego-desktop-${corrosionSync}-${boxImageSrc}`}
                    src={boxImageSrc}
                    alt=""
                    className="relative z-0 max-h-96 w-full object-cover"
                    width={1024}
                    height={1024}
                    quality={1}
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL="/images/placeholder.jpg"
                    sizes="(max-width: 1024px) 100vw, 896px"
                  />
                </EgoArtFrame>
              </button>
              <div
                className="absolute bottom-0 left-0 z-10 flex w-fit max-w-full overflow-hidden flex-row flex-wrap items-center gap-1.5 rounded-tr-md bg-primary-500 p-1.5 sm:gap-2 sm:p-2 md:gap-2 md:p-2.5 lg:gap-2.5 lg:p-3"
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
                  onClick={() => setProfileModalOpen(true)}
                  className="flex w-fit cursor-pointer items-center justify-center rounded-md bg-primary-300 px-2 py-1 font-sans text-xs text-primary-100 transition-opacity hover:opacity-95 sm:px-2.5 sm:py-1.5 md:px-3 md:py-2"
                >
                  크게보기
                </button>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5 lg:w-[30%] lg:flex-none lg:gap-2 lg:pl-5 lg:pr-5 lg:pt-8 lg:pb-8">
            <Image
              src={`/assets/common/${grade}.webp`}
              alt="grade"
              className="w-9 h-5 md:w-14 md:h-8"
              width={1024}
              height={1024}
              quality={10}
              loading="lazy"
            />
            <p className="w-full text-start break-words text-xl md:text-2xl font-bold font-sans lg:font-sansBold text-primary-100 mt-1">
              {name}
            </p>
            <p className="text-xl md:text-2xl font-bold font-sans lg:font-sansBold text-primary-100">
              {character}
            </p>
            <div className="hidden lg:block mt-auto">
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

      <div className="lg:hidden">
        <EgoDetail
          resistance={resistance}
          cost={cost}
          season={season}
          releaseDate={releaseDate}
          obtainingMethod={obtainingMethod}
        />
      </div>

      {profileModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label="Ego art"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full flex-col items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-full min-h-[70vh] sm:min-h-[75vh] lg:min-h-[80vh]">
              <EgoArtFrame
                className="relative w-full min-h-[70vh] sm:min-h-[75vh] lg:min-h-[80vh]"
                roundedClassName="rounded-md"
              >
                <Image
                  key={`ego-modal-${corrosionSync}-${boxImageSrc}`}
                  src={boxImageSrc}
                  alt=""
                  className="relative z-0 rounded-md object-cover object-center"
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  quality={100}
                  priority
                />
              </EgoArtFrame>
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
