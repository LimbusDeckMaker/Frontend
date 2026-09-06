"use client";

import { Tooltip } from "@material-tailwind/react";
import { Button } from "@/ui/button/Button";

const EXTRACTION_SUBTEXTS = [
  "※화면 클릭 시 추출창으로 이동합니다.",
  "※추출 시 효과음이 나오니 참고 바랍니다.",
  // "※추출팩 클릭 시 추출창으로 이동합니다.",
  // "※우측 슬라이드 또는 좌우의 추출팩을 클릭하여 이동할 수 있습니다.",
];

interface ExtractionHeaderProps {
  /** 추출 완료 여부 — 추출 전엔 HOME 버튼만 노출 */
  hasExtracted: boolean;
  /** 추출 버튼 클릭 시 실행 — count(1 또는 10) 전달 */
  onExtract: (count: number) => void;
  /** HOME 버튼 클릭 시 실행 — 추출전 화면으로 이동 */
  onHome: () => void;
  /** 확률표 버튼 클릭 시 실행 — 추출전 화면에서 확률표 오버레이 토글 */
  onToggleProbability: () => void;
  /** 모션 재생 중 여부 — true면 추출/HOME 버튼 비활성화 */
  isPlaying: boolean;
}

/** 추출 페이지 상단 — 타이틀 + 안내 문구/추출 액션 버튼 */
export const ExtractionHeader = ({
  hasExtracted,
  onExtract,
  onHome,
  onToggleProbability,
  isPlaying,
}: ExtractionHeaderProps) => {
  return (
    <div className="mb-4">
      <h1 className="font-sansBold text-lg font-bold text-primary-100 md:text-2xl">
        빵칭코
      </h1>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="font-sans text-sm text-primary-200 md:text-base">
          {EXTRACTION_SUBTEXTS.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <div className="flex shrink-0 justify-end gap-2">
          {hasExtracted && (
            <>
              <Button
                size="mb-tiny"
                radius="5"
                colorVariation="default"
                onClick={() => onExtract(1)}
                disabled={isPlaying}
                className="font-pretendard-regular px-[13px] text-lg"
              >
                1회 추출
              </Button>
              <Button
                size="mb-tiny"
                radius="5"
                colorVariation="default"
                onClick={() => onExtract(10)}
                disabled={isPlaying}
                className="font-pretendard-regular px-[13px] text-lg"
              >
                10회 추출
              </Button>
            </>
          )}
          {hasExtracted ? (
            <Tooltip
              offset={10}
              className="relative bg-primary-500 text-xs text-primary-100 after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-8 after:border-transparent after:border-t-primary-500 after:content-['']"
              content={<span>추출 홈으로 이동 시 로그가 초기화 됩니다!</span>}
            >
              <Button
                size="mb-tiny"
                radius="5"
                onClick={onHome}
                disabled={isPlaying}
                className="font-pretendard-regular bg-primary-500 px-[13px] text-lg text-primary-200 active:bg-primary-500 active:text-primary-200"
              >
                HOME
              </Button>
            </Tooltip>
          ) : (
            <Button
              size="mb-tiny"
              radius="5"
              colorVariation="default"
              onClick={onToggleProbability}
              disabled={isPlaying}
              className="font-pretendard-regular px-[13px] text-lg"
            >
              확률표
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
