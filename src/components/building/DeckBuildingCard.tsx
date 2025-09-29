"use client";
import Image from "next/image";
import { splitIdentityName } from "@/utils/splitIdentityName";

export default function DeckBuildingCard({
  onClick,
  url,
  identityName,
  useCase,
  egoResources,
  index,
}: {
  onClick?: () => void;
  url: string;
  identityName: string;
  useCase: "편성" | "서포트" | null;
  egoResources: string[];
  index: number;
}) {
  const opacityClass =
    useCase === null
      ? "filter grayscale brightness-[0.6]"
      : useCase === "서포트"
      ? "opacity-50"
      : "opacity-100";

  const nameLines = splitIdentityName(identityName);

  const nameColorClass =
    useCase === "서포트" ? "text-cyan-500" : "text-amber-400";

  return (
    <div
      className="relative w-full sm:w-[125px] md:w-[150px] shrink-0 cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      role="button"
    >
      {useCase === "서포트" && (
        <div className="absolute left-1/2 -translate-x-1/2 sm:top-[25%] top-auto sm:bottom-auto bottom-11 z-10 pointer-events-none">
          <div className="relative inline-block">
            <span
              aria-hidden
              className="absolute"
              style={{
                left: "50%",
                top: "56%",
                transform: "translate(-50%, -50%)",
                width: "115%",
                height: "0.6em",
                borderRadius: "9999px",
                background:
                  "radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 60%, rgba(0,0,0,0) 100%)",
                filter: "blur(6px)",
              }}
            />
            <span
              className="relative text-cyan-500 font-extrabold text-lg tracking-wide select-none"
              style={{
                textShadow:
                  "0 2px 0 rgba(0,0,0,0.9), 0 4px 8px rgba(0,0,0,0.9)",
              }}
            >
              SUPPORT
            </span>
          </div>
        </div>
      )}

      <div className={`${opacityClass} flex flex-col items-center`}>
        <div className="relative w-full rounded-lg overflow-hidden shadow-lg">
          <div className="absolute top-2 right-2 z-20 rounded-full">
            <div
              className="absolute inset-[-6px] -z-10 rounded-full overflow-hidden"
              style={{
                background:
                  "radial-gradient(circle at 65% 40%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.7) 60%, transparent 85%)",
                filter: "blur(4px)",
              }}
            />
            <Image
              src={`/assets/profile/logo/${index + 1}.webp`}
              alt="Logo"
              width={27}
              height={27}
              className="rounded-full"
            />
          </div>

          <Image
            src={url}
            alt="Deck Building Card"
            width={150}
            height={250}
            draggable={false}
            className="object-cover w-full sm:h-auto h-[75px] transition-transform duration-200 hover:scale-105 origin-center"
            style={{ objectPosition: "center 30%" }}
          />

          <div className="absolute inset-0  pointer-events-none">
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/100 to-transparent rounded-b-lg" />
          </div>

          <div className="absolute bottom-2 right-[15px] z-20 max-w-[80%]">
            <span
              className={`hidden sm:block break-words whitespace-normal text-right ${nameColorClass} text-base px-1 py-0.5 rounded`}
              style={{
                textShadow: `
      0 0 1px rgba(0,0,0,1),
      0 1px 0 rgba(0,0,0,1),
      0 1px 2px rgba(0,0,0,0.5),
      0 2px 4px rgba(0,0,0,0.2)
      `,
              }}
            >
              {nameLines.map((line, i) => (
                <span key={i} className="block ">
                  {line}
                </span>
              ))}
            </span>
          </div>
        </div>

        {useCase === "편성" && (
          <div className="w-full mt-1 flex gap-x-1 justify-center">
            {egoResources.map((res, idx) => {
              const hasResource = Boolean(res && resourceColorMap[res]);
              const colorClass = hasResource
                ? resourceColorMap[res]
                : "bg-primary-400";
              const imgSrc = hasResource ? resourseImgMap[res] : null;

              const isFirst = idx === 0;
              const isLast = idx === egoResources.length - 1;

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-center ${colorClass}`}
                  style={{
                    width: "33px",
                    height: "23px",
                    borderTopLeftRadius: isFirst ? "6px" : "0px",
                    borderBottomLeftRadius: isFirst ? "6px" : "0px",
                    borderTopRightRadius: isLast ? "6px" : "0px",
                    borderBottomRightRadius: isLast ? "6px" : "0px",
                  }}
                >
                  {imgSrc && (
                    <Image
                      src={imgSrc}
                      alt={res || ""}
                      width={20}
                      height={20}
                      className="object-contain"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const resourceColorMap: Record<string, string> = {
  분노: "bg-res-red",
  색욕: "bg-res-orange",
  나태: "bg-res-yellow",
  탐식: "bg-res-green",
  우울: "bg-res-blue",
  오만: "bg-res-navy",
  질투: "bg-res-purple",
};

const resourseImgMap: { [key: string]: string } = {
  분노: "/assets/resource/Wrath.webp",
  색욕: "/assets/resource/Lust.webp",
  나태: "/assets/resource/Sloth.webp",
  탐식: "/assets/resource/Gluttony.webp",
  우울: "/assets/resource/Gloom.webp",
  오만: "/assets/resource/Pride.webp",
  질투: "/assets/resource/Envy.webp",
};
