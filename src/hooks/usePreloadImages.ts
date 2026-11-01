import { useEffect } from "react";

/** md 이상 구간 — hover 이미지 미리 불러오기, 이름 글자 수 제한에 사용 (Tailwind md와 동일) */
export const MD_UP_MEDIA = "(min-width: 768px)";

/** 목록을 받으면 hover 이미지를 미리 불러와 첫 hover 지연을 줄임(md 이상만 — 모바일은 hover 이미지 없음) */
export const usePreloadImages = (images: (string | null)[]) => {
  const imageKey = images.join("\n");
  useEffect(() => {
    if (!imageKey || !window.matchMedia(MD_UP_MEDIA).matches) return;
    imageKey.split("\n").forEach((src) => {
      if (src) new window.Image().src = src;
    });
  }, [imageKey]);
};
