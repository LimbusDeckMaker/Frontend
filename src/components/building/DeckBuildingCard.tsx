"use client";
import Image from "next/image";

export default function DeckBuildingCard({
  onClick,
  url,
  identityName,
  useCase,
  egoResources,
}: {
  onClick?: () => void;
  url: string;
  identityName: string;
  useCase: "편성" | "서포트" | null;
  egoResources: string[];
}) {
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
      {useCase === "서포트" && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <span className="bg-primary-500 text-white text-sm font-bold px-2 py-1 rounded">
            SUPPORT
          </span>
        </div>
      )}

      <div className={`${opacityClass} flex flex-col items-center`}>
        <div className="relative w-full">
          <Image
            src={url}
            alt="Deck Building Card"
            width={150}
            height={250}
            draggable={false}
            className="rounded-lg shadow-lg object-cover w-full h-auto"
          />

          <div className="absolute bottom-2 left-2 right-2 z-20">
            <span className="block text-center truncate bg-primary-500 bg-opacity-50 text-white text-xs px-1 py-0.5 rounded">
              {identityName}
            </span>
          </div>
        </div>

        {useCase === "편성" && (
          <div className="w-full mt-1 flex h-1 gap-x-1 px-2 justify-center">
            {egoResources.map((res, idx) => {
              const colorClass = resourceColorMap[res] || "border-transparent";
              return (
                <span
                  key={idx}
                  className={`w-[15%] border-b-4 ${colorClass}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const resourceColorMap: { [key: string]: string } = {
  분노: "border-b-res-red",
  색욕: "border-b-res-orange",
  나태: "border-b-res-yellow",
  탐식: "border-b-res-green",
  우울: "border-b-res-blue",
  오만: "border-b-res-navy",
  질투: "border-b-res-purple",
};
