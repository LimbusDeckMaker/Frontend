"use client";
import Image from "next/image";

export default function DeckBuildingCard({
  onClick,
  url,
  identityName,
  useCase,
}: {
  onClick?: () => void;
  url: string;
  identityName: string;
  useCase: "편성" | "서포트" | null;
}) {
  const cardUrl = url;

  const opacityClass =
    useCase === null
      ? "filter grayscale"
      : useCase === "서포트"
      ? "opacity-50"
      : "opacity-100";

  return (
    <div
      className="relative w-[100px] sm:w-[125px] md:w-[150px] shrink-0 cursor-pointer transform transition-transform duration-200 hover:scale-105"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      role="button"
    >
      {/* SUPPORT overlay */}
      {useCase === "서포트" && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <span className="bg-primary-500 text-white text-sm font-bold px-2 py-1 rounded">
            SUPPORT
          </span>
        </div>
      )}

      {/* 이미지 래퍼에 opacityClass 적용, relative 추가 */}
      <div className={`${opacityClass} flex flex-col items-center relative`}>
        <Image
          src={cardUrl}
          alt="Deck Building Card"
          width={150}
          height={250}
          draggable={false}
          className="rounded-lg shadow-lg object-cover w-full h-auto"
        />
        {/* identityName overlay: 한 줄, ellipsis, 중앙 정렬 */}
        <div className="absolute bottom-2 left-0 right-0 px-2">
          <span className="block w-full text-center truncate bg-primary-500 bg-opacity-50 text-white text-xs px-1 py-0.5 rounded">
            {identityName}
          </span>
        </div>
      </div>
    </div>
  );
}
