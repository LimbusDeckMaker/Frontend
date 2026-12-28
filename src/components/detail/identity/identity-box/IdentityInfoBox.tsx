"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  identityImageUrlWithInfoSuffix,
  resolveIdentityModalEnlargedImageUrl,
} from "@/utils/identityCdnImage";
import IdentityDetail from "./IdentityDetail";
import { trackEvent } from "@/lib/analytics";

interface IdentityInfoBoxProps {
  character: string;
  name: string;
  affiliation: string | string[];
  beforeImage: string | null;
  beforeZoomImage: string | null;
  afterImage: string | null;
  afterZoomImage: string | null;
  afterProfileImage: string;
  grade: number;
  season: number;
  releaseDate: string;
  obtainingMethod: string;
  resistance: string[];
  status: {
    life: string;
    speed: string;
    defend: string;
  };
}

// TODO: 이미지 경로 변경된 점 있어서 머지 후 수정 필요
const gradeImg = [
  "/assets/common/1.webp",
  "/assets/common/2.webp",
  "/assets/common/3.webp",
];

/** lg 미만 뷰포트 — 모바일 모달에서만 `_info` 일러스트 사용 */
function useIsBelowLgViewport() {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === "undefined") return () => { };
      const mq = window.matchMedia("(max-width: 1023px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(max-width: 1023px)").matches,
    () => false
  );
}

const IdentityInfoBox = ({
  character,
  name,
  beforeImage,
  beforeZoomImage,
  afterImage,
  afterZoomImage,
  afterProfileImage,
  affiliation,
  grade,
  // season,  // TODO: 시즌 정보는 피그마에 없어져서 삭제
  releaseDate,
  obtainingMethod,
  resistance,
  status,
}: IdentityInfoBoxProps) => {
  const statusArray = [status.life, status.speed, status.defend];
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  /** 인포 영역(모바일·데스크 프로필 이미지) 전용 0=III, 1=IV — 탭 동기화와 독립 */
  const [infoImageSync, setInfoImageSync] = useState(0);
  /** 모달 확대 이미지 전용 0=III, 1=IV — 인포·탭과 독립 */
  const [modalImageSync, setModalImageSync] = useState(0);

  const openProfileModal = () => {
    // 열린 뒤에도 뒤쪽 버튼에 포커스가 남아 Enter로 다시 눌릴 수 있다
    if (profileModalOpen) return;
    setProfileModalOpen(true);
    trackEvent("detail_image_open");
  };
  // updater 안에서 보내면 StrictMode에서 두 번 실행되므로 다음 값을 밖에서 계산
  const switchImage = (next: number, setImageSync: (value: number) => void) => {
    setImageSync(next);
    trackEvent("detail_image_switch", { image_state: next === 1 ? "sync_4" : "sync_3" });
  };
  const toggleInfoImageSync = () => switchImage(infoImageSync === 1 ? 0 : 1, setInfoImageSync);
  const toggleModalImageSync = () => switchImage(modalImageSync === 1 ? 0 : 1, setModalImageSync);

  const infoBoxEnlargedSrc = resolveIdentityModalEnlargedImageUrl({
    synchronizationIsIV: infoImageSync === 1,
    beforeZoomImage,
    afterZoomImage,
    beforeImage,
    afterImage,
  });

  /** 모바일 박스: dictionary/identity/{id} 응답의 afterProfileImage 그대로 사용 */
  const mobileProfileCropSrc = afterProfileImage;
  /** 데스크톱 박스: 인포 동기화 상태 기준 줌 이미지, 없으면 프로필 크롭 폴백 */
  const desktopBoxImageSrc = infoBoxEnlargedSrc || mobileProfileCropSrc;

  const isMobileViewport = useIsBelowLgViewport();

  const modalEnlargedSrc = useMemo(() => {
    const src = resolveIdentityModalEnlargedImageUrl({
      synchronizationIsIV: modalImageSync === 1,
      beforeZoomImage,
      afterZoomImage,
      beforeImage,
      afterImage,
    });
    if (isMobileViewport) return identityImageUrlWithInfoSuffix(src);
    return src;
  }, [
    modalImageSync,
    beforeZoomImage,
    afterZoomImage,
    beforeImage,
    afterImage,
    isMobileViewport,
  ]);

  useEffect(() => {
    if (!profileModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [profileModalOpen]);

  return (
    <div className="bg-primary-500 text-white w-full rounded-md">
      <div className="w-full h-auto px-1 lg:px-0 gap-2 flex flex-col items-center relative">
        <div className="w-full p-3 lg:p-0">
          <div className="flex w-full flex-row items-stretch gap-4 lg:hidden">
            <div className="flex w-[40%] min-w-0 shrink-0 flex-col">
              <button
                type="button"
                onClick={openProfileModal}
                className="block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
                aria-label="프로필 크게 보기"
              >
                <Image
                  key={`identity-mobile-profile-${infoImageSync}-${mobileProfileCropSrc}`}
                  src={mobileProfileCropSrc}
                  alt="profile"
                  className="w-full h-auto max-h-40 rounded-tl-md object-cover"
                  width={1024}
                  height={1024}
                  quality={1}
                  priority
                  placeholder="blur"
                  blurDataURL="/images/placeholder.jpg"
                  sizes="(max-width: 768px) 100vw, 512px"
                  style={{ width: "100%", height: "auto" }}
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
                  <span className="text-primary-100">소속 </span>:{" "}
                  {Array.isArray(affiliation) ? affiliation.join(", ") : affiliation}
                </p>
                <p className="break-words">
                  <span className="text-primary-100">출시시기 </span>: {releaseDate}
                </p>
              </div>
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between">
              <div className="flex shrink-0 flex-col gap-1.5">
                <Image
                  src={gradeImg[grade - 1]}
                  alt="grade"
                  className="h-5 w-auto max-w-none object-contain object-left md:h-8"
                  width={200}
                  height={72}
                  quality={10}
                  loading="lazy"
                  style={{ width: "auto" }}
                />
                <div className="mt-1 flex min-w-0 w-full flex-col gap-0">
                  <p className="w-full text-start break-words text-xl font-bold leading-tight font-sans text-primary-100 md:text-2xl lg:font-sansBold">
                    {name}
                  </p>
                  <p className="text-xl font-bold leading-tight font-sans text-primary-100 md:text-2xl lg:font-sansBold">
                    {character}
                  </p>
                </div>
              </div>
              <div className="w-full min-w-0 shrink-0">
                <IdentityDetail
                  statusArray={statusArray}
                  resistance={resistance}
                  obtainingMethod={obtainingMethod}
                  affiliation={affiliation}
                  releaseDate={releaseDate}
                  omitAffiliationRelease
                  embeddedInInfoColumn
                />
              </div>
            </div>
          </div>

          <div className="hidden lg:flex lg:w-full lg:flex-row lg:items-stretch lg:gap-0">
            <div className="relative min-w-0 w-[70%] overflow-hidden rounded-l-md">
              <button
                type="button"
                onClick={openProfileModal}
                className="relative z-0 block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
                aria-label="프로필 크게 보기"
              >
                <Image
                  key={`identity-box-${infoImageSync}-${desktopBoxImageSrc}`}
                  src={desktopBoxImageSrc}
                  alt="profile"
                  className="max-h-96 w-full object-cover"
                  width={1024}
                  height={1024}
                  quality={1}
                  priority
                  placeholder="blur"
                  blurDataURL="/images/placeholder.jpg"
                  sizes="(max-width: 1024px) 100vw, 896px"
                  style={{ width: "100%", height: "auto" }}
                />
              </button>
              <div
                className="absolute bottom-0 left-0 z-10 flex w-fit max-w-full overflow-hidden flex-row flex-wrap items-center gap-1.5 rounded-tr-md bg-primary-500 p-1.5 sm:gap-2 sm:p-2 md:gap-2 md:p-2.5 lg:gap-2.5 lg:p-3 xl:gap-3 xl:p-3.5"
                role="group"
                aria-label="프로필 동기화 및 확대"
              >
                <span className="whitespace-nowrap font-sans text-xs text-primary-100">
                  동기화
                </span>
                <button
                  type="button"
                  onClick={toggleInfoImageSync}
                  aria-pressed={infoImageSync === 1}
                  aria-label={infoImageSync === 1 ? "IV 동기화" : "III 동기화"}
                  className="flex size-[17px] shrink-0 items-center justify-center rounded-full border-2 border-primary-300 bg-primary-300 transition-opacity hover:opacity-90"
                >
                  {infoImageSync === 1 ? (
                    <span className="size-1.5 rounded-full bg-primary-100" />
                  ) : null}
                </button>
                <button
                  type="button"
                  onClick={openProfileModal}
                  className="flex w-fit cursor-pointer items-center justify-center rounded-md bg-primary-300 px-2 py-1 font-sans text-xs text-primary-100 transition-opacity hover:opacity-95 sm:px-2.5 sm:py-1.5 md:px-3 md:py-2 lg:px-3 lg:py-2 xl:px-3.5 xl:py-2"
                >
                  크게보기
                </button>
              </div>
            </div>
            <div className="flex min-w-0 w-[30%] flex-none flex-col gap-2 pl-5 pr-5 pt-8 pb-8">
              <Image
                src={gradeImg[grade - 1]}
                alt="grade"
                className="h-5 w-auto max-w-none object-contain object-left md:h-8"
                width={200}
                height={72}
                quality={10}
                loading="lazy"
                style={{ width: "auto" }}
              />
              <div className="mt-1 flex min-w-0 w-full flex-col gap-0">
                <p className="w-full text-start break-words text-xl font-bold leading-tight font-sans text-primary-100 md:text-2xl lg:font-sansBold">
                  {name}
                </p>
                <p className="text-xl font-bold leading-tight font-sans text-primary-100 md:text-2xl lg:font-sansBold">
                  {character}
                </p>
              </div>
              <div className="mt-auto">
                <IdentityDetail
                  statusArray={statusArray}
                  resistance={resistance}
                  obtainingMethod={obtainingMethod}
                  affiliation={affiliation}
                  releaseDate={releaseDate}
                />
              </div>
            </div>
          </div>
        </div>
        {/* Button to trigger collapse on smaller screens */}
        {/* <div className="lg:hidden">
          <Button
            onClick={toggleOpen}
            className="text-white flex items-center bg-transparent border-none shadow-none focus:outline-none"
            placeholder={"button"}
          >
            상세정보
            {open ? <FaArrowUp /> : <FaArrowDown />}
          </Button>
        </div> */}
      </div>

      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label="프로필 이미지"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full flex-col items-center gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-full min-h-[70vh] sm:min-h-[75vh] lg:min-h-[80vh]">
              <div className="relative w-full min-h-[70vh] sm:min-h-[75vh] lg:min-h-[80vh]">
                <Image
                  key={`identity-modal-${modalImageSync}-${modalEnlargedSrc}`}
                  src={modalEnlargedSrc}
                  alt="profile enlarged"
                  className="rounded-md object-cover object-center"
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  quality={100}
                  priority
                />
              </div>
            </div>
            <div className="flex w-full max-w-3xl flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={toggleModalImageSync}
                className="flex h-12 w-36 shrink-0 items-center justify-center rounded-md bg-primary-300 font-sansBold text-xl text-white"
              >
                동기화 전환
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
      )}
    </div>
  );
};

export default IdentityInfoBox;
