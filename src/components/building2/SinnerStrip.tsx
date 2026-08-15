import Image from "next/image";
import {
  CARD_KEYWORD_ICONS,
  RESOURCE_ITEMS,
  SINNER_FALLBACKS,
} from "./constants";
import type { DeckSlot } from "@/interfaces/building2";

export default function SinnerStrip({
  cards,
  isLoading,
}: {
  cards: DeckSlot[];
  isLoading: boolean;
}) {
  return (
    <section className="ml-[20px] mt-[50px] w-[1222px]">
      <div className="grid h-[380px] grid-cols-[repeat(12,100px)] gap-x-[2px]">
        {cards.slice(0, 12).map((card, index) => {
          const isUsed = card.useCase !== null;
          const isAccented = index === 7 || index === 8 || index === 9;
          const accentClass = !isUsed
            ? "bg-primary-300"
            : isAccented
              ? "bg-cyan-500"
              : "bg-amber-500";
          const accentText = !isUsed
            ? "text-primary-300"
            : isAccented
              ? "text-cyan-500"
              : "text-amber-500";
          const imageSrc = getCardImage(card, index, isUsed);
          const cardResources = card.resources
            .map((value, resourceIndex) => ({
              value,
              resource: RESOURCE_ITEMS[resourceIndex],
            }))
            .filter((item) => item.value > 0)
            .slice(0, 3);
          const resources = cardResources.length
            ? cardResources
            : RESOURCE_ITEMS.slice(0, 3).map((resource) => ({
                value: 0,
                resource,
              }));

          return (
            <article
              key={`${card.id}-${index}`}
              className="isolate grid h-[380px] w-[100px] grid-cols-1 grid-rows-1 overflow-visible"
            >
              <div
                className={`z-10 col-start-1 row-start-1 mt-[11.50px] h-[368.5px] w-[100px] ${accentClass}`}
                style={{
                  clipPath: "polygon(0 21.58px, 100% 0, 100% 361.85px, 0 100%)",
                }}
              />
              <div
                className="z-20 col-start-1 row-start-1 mt-[13.23px] h-[364.77px] w-[100px] bg-zinc-300"
                style={{
                  clipPath: "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)",
                }}
              />
              <div
                className="z-30 col-start-1 row-start-1 mt-[13.23px] grid h-[364.77px] w-[100px] grid-cols-1 grid-rows-1 overflow-hidden"
                style={{
                  clipPath: "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)",
                }}
              >
                <Image
                  src={imageSrc}
                  alt={card.identityName || `수감자 ${index + 1}`}
                  width={716}
                  height={402}
                  sizes="716px"
                  className={`col-start-1 row-start-1 h-[402px] w-[716px] max-w-none -translate-x-[353px] -translate-y-[13.23px] object-cover ${isUsed ? "" : "opacity-45 grayscale"}`}
                />
                <div className="col-start-1 row-start-1 h-[402px] w-[716px] max-w-none -translate-x-[353px] -translate-y-[13.23px] bg-gradient-to-b from-black/0 from-[32%] via-black/50 via-[59%] to-black to-[78%]" />
              </div>
              <div
                className="z-20 col-start-1 row-start-1 -ml-1 -mt-1 h-9 w-28 bg-zinc-300"
                style={{
                  clipPath:
                    "polygon(96.79% 41.33%, 2.29% 100%, 0.46% 73.33%, 0 0, 100% 0, 96.79% 41.33%)",
                }}
              />
              <div
                className={`z-0 col-start-1 row-start-1 -ml-0.5 -mt-[21px] justify-center font-pretendard text-pc-headline font-bold ${accentText}`}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="z-40 col-start-1 row-start-1 ml-[17px] mt-[299px] flex">
                {CARD_KEYWORD_ICONS.map((icon, keywordIndex) => (
                  <Image
                    key={`${icon}-${keywordIndex}`}
                    src={icon}
                    alt="출혈"
                    width={26}
                    height={24}
                    className="h-6 w-[26px] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.25)]"
                  />
                ))}
              </div>
              <div className="z-40 col-start-1 row-start-1 ml-1 mt-[329px] grid w-[94px] grid-cols-3">
                {resources.map((item) => (
                  <span
                    key={`${item.resource.name}-value`}
                    className="justify-self-center font-pretendard text-pc-deck-text font-normal text-blue-800"
                  >
                    {item.value}
                  </span>
                ))}
              </div>
              <div className="z-40 col-start-1 row-start-1 ml-1 mt-[335px] grid w-[77px] grid-cols-3 gap-[19px]">
                {resources.map((item) => (
                  <Image
                    key={`${item.resource.name}-icon`}
                    src={item.resource.icon}
                    alt={item.resource.name}
                    width={13}
                    height={13}
                    className="size-3"
                  />
                ))}
              </div>
              <div className="z-40 col-start-1 row-start-1 mr-[5px] mt-[164px] justify-self-end whitespace-pre-line break-keep text-right font-pretendard text-pc-body font-normal leading-[23px] text-primary-100">
                {formatIdentityName(card.identityName)}
              </div>
            </article>
          );
        })}
      </div>
      {isLoading && (
        <p className="mt-3 text-right text-pc-small text-primary-200">
          저장된 덱을 불러오는 중입니다.
        </p>
      )}
    </section>
  );
}

function getCardImage(card: DeckSlot, index: number, isUsed: boolean) {
  const fallback = SINNER_FALLBACKS[index] ?? SINNER_FALLBACKS[0];
  if (card.identityName === "LCB 수감자") return fallback;

  const candidates = [card.urlNormal, card.url, card.afterProfileImage].filter(
    Boolean
  ) as string[];
  const usable = candidates.find((src) => {
    if (src.startsWith("undefined/")) return false;
    if (src.startsWith("/")) return true;
    try {
      const url = new URL(src);
      return Boolean(url.hostname) && !url.hostname.includes("undefined");
    } catch {
      return false;
    }
  });
  return isUsed ? (usable ?? fallback) : fallback;
}

function formatIdentityName(name: string) {
  if (!name || name === "LCB 수감자") {
    return "로보토미\nE.G.O::\n사랑과\n증오의\n이름으로";
  }
  return name.replace(/\s+/g, "\n");
}
