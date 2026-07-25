import Image from "next/image";
import { CARD_KEYWORD_ICONS, RESOURCE_ITEMS, SINNER_FALLBACKS } from "./constants";
import type { DeckSlot } from "@/interfaces/building2";

export default function SinnerStrip({
  cards,
  isLoading,
}: {
  cards: DeckSlot[];
  isLoading: boolean;
}) {
  return (
    <section className="mt-[50px]">
      <div className="grid h-96 grid-cols-12">
        {cards.slice(0, 12).map((card, index) => {
          const isUsed = card.useCase !== null;
          const isAccented = index === 7 || index === 8 || index === 9;
          const accentClass = isAccented ? "bg-[#00c7d8]" : "bg-[#f59e0b]";
          const accentText = !isUsed
            ? "text-[#6d421a]"
            : isAccented
              ? "text-[#00c7d8]"
              : "text-[#f59e0b]";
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
              className="isolate relative h-96 w-24 overflow-visible"
            >
              <div
                className={`absolute left-0 top-[11.50px] z-10 h-[368.5px] w-24 ${accentClass}`}
                style={{
                  clipPath:
                    "polygon(0 21.58px, 100% 0, 100% 361.85px, 0 100%)",
                }}
              />
              <div
                className="absolute left-0 top-[13.23px] z-20 h-[364.77px] w-24 bg-zinc-300"
                style={{
                  clipPath:
                    "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)",
                }}
              />
              <div
                className="absolute left-0 top-[13.23px] z-30 h-[364.77px] w-24 overflow-hidden"
                style={{
                  clipPath:
                    "polygon(0 21.49px, 100% 0, 100% 349.27px, 0 100%)",
                }}
              >
                <Image
                  src={imageSrc}
                  alt={card.identityName || `수감자 ${index + 1}`}
                  width={716}
                  height={402}
                  sizes="716px"
                  className={`absolute left-[-353px] top-[-13.23px] h-96 w-[716px] max-w-none object-cover ${isUsed ? "" : "grayscale opacity-45"}`}
                />
                <div className="absolute left-[-353px] top-[-13.23px] h-96 w-[716px] bg-gradient-to-b from-black/0 from-[25%] via-black/50 via-[55%] to-black to-[75%]" />
              </div>
              <div
                className="absolute left-[-4px] top-[-4px] z-20 h-9 w-28 bg-zinc-300"
                style={{
                  clipPath:
                    "polygon(96.79% 41.33%, 2.29% 100%, 0.46% 73.33%, 0 0, 100% 0, 96.79% 41.33%)",
                }}
              />
              <div
                className={`absolute left-[-2px] top-[-15px] z-0 justify-center font-pretendard text-5xl font-bold ${accentText}`}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              {CARD_KEYWORD_ICONS.map((icon, keywordIndex) => (
                <Image
                  key={`${icon}-${keywordIndex}`}
                  src={icon}
                  alt="출혈"
                  width={26}
                  height={24}
                  className="absolute z-40 size-6 shadow-[0px_1px_1px_0px_rgba(0,0,0,0.25)]"
                  style={{ left: 17 + keywordIndex * 26, top: 299 }}
                />
              ))}
              {resources.map((item, resourceIndex) => (
                <span
                  key={`${item.resource.name}-value`}
                  className="absolute z-40 w-3 justify-center font-pretendard text-xl font-normal text-sky-800"
                  style={{
                    left: [18, 49.55, 82.11][resourceIndex],
                    top: 329,
                  }}
                >
                  {item.value}
                </span>
              ))}
              {resources.map((item, resourceIndex) => (
                <Image
                  key={`${item.resource.name}-icon`}
                  src={item.resource.icon}
                  alt={item.resource.name}
                  width={13}
                  height={13}
                  className="absolute z-40 size-3"
                  style={{
                    left: [4, 36, 68][resourceIndex],
                    top: [336, 335, 335][resourceIndex],
                  }}
                />
              ))}
              <div className="absolute left-[24px] top-[164px] z-40 justify-center whitespace-pre-line break-keep text-right font-pretendard text-lg font-normal leading-[23px] text-orange-200">
                {formatIdentityName(card.identityName)}
              </div>
            </article>
          );
        })}
      </div>
      {isLoading && (
        <p className="mt-3 text-right text-[13px] text-[#996633]">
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
  return isUsed ? usable ?? fallback : fallback;
}

function formatIdentityName(name: string) {
  if (!name || name === "LCB 수감자") {
    return "로보토미\nE.G.O::\n사랑과\n증오의\n이름으로";
  }
  return name.replace(/\s+/g, "\n");
}
