"use client";
import Image from "next/image";

export default function DeckBuildingCard({
  onClick,
  url,
  useCase,
}: {
  onClick?: () => void;
  url: string;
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
      className={`w-[100px] sm:w-[125px] md:w-[150px] shrink-0 cursor-pointer transform transition-transform duration-200 hover:scale-105 ${opacityClass}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      role="button"
    >
      <div className="flex flex-col items-center">
        <Image
          src={cardUrl}
          alt="Deck Building Card"
          width={150}
          height={250}
          draggable={false}
          className="rounded-lg shadow-lg object-cover w-full h-auto"
        />
      </div>
    </div>
  );
}
