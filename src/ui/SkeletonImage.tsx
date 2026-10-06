"use client";

import { useCallback, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/ui/Skeleton";

interface SkeletonImageProps extends ImageProps {
  /** 이미지를 감싸는 박스 — 크기(aspect-*, size-*)·모서리(rounded-*)·overflow-hidden 지정 */
  wrapperClassName?: string;
}

/**
 * 이미지가 완전히 로드될 때까지 Skeleton을 보여주는 next/image 래퍼.
 * 박스 크기를 wrapperClassName으로 먼저 고정해서 로드 전후 레이아웃이 변하지 않는다.
 * 로드 실패 시에도 Skeleton을 걷어서 무한 로딩을 막는다.
 */
const SkeletonImage = ({
  wrapperClassName,
  className,
  alt,
  ...imageProps
}: SkeletonImageProps) => {
  const { src } = imageProps;
  // src가 바뀌면(예: 동기화 토글) 새 이미지가 로드될 때까지 다시 Skeleton 표시
  const [settledSrc, setSettledSrc] = useState<ImageProps["src"] | null>(null);
  const isSettled = settledSrc === src;

  // next/image의 onLoad는 img.decode() 이후에 호출되어 백그라운드 탭 등에서 지연될 수 있으므로
  // 브라우저 네이티브 load/error 이벤트를 직접 구독한다.
  // hydration 전에 이미 로드가 끝난 이미지는 img.complete로 즉시 감지한다.
  const imageRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const settle = () => setSettledSrc(src);
      if (img.complete) {
        settle();
        return;
      }
      img.addEventListener("load", settle);
      img.addEventListener("error", settle);
      return () => {
        img.removeEventListener("load", settle);
        img.removeEventListener("error", settle);
      };
    },
    [src]
  );

  return (
    <div className={cn("relative", wrapperClassName)}>
      {!isSettled && (
        <Skeleton className="absolute inset-0 h-full w-full rounded-[inherit] bg-primary-300" />
      )}
      <Image
        {...imageProps}
        ref={imageRef}
        alt={alt}
        className={cn(className, !isSettled && "opacity-0")}
      />
    </div>
  );
};

export { SkeletonImage };
