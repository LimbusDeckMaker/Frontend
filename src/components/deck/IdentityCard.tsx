import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";
import { toImageProxyUrl } from "@/utils/imageProxy";
import {
  red,
  orange,
  yellow,
  green,
  blue,
  navy,
  purple,
} from "@/constants/identityKeyword";

interface IdentityCardProps {
  identity: Identity;
  isSelected?: boolean;
  handleSelect?: (identity: Identity) => void;
  groupingType?: "keyword" | "sinner";
  forceBorder?: boolean;
  sinnerImagePosition?: "top-right" | "bottom-right" | "none";
  captureMode?: boolean;
}

const keywordCategories = {
  화상: red,
  출혈: orange,
  진동: yellow,
  파열: green,
  침잠: blue,
  호흡: navy,
  충전: purple,
};

const IdentityCard = ({
  identity,
  isSelected = true,
  handleSelect,
  groupingType = "keyword",
  forceBorder = false,
  sinnerImagePosition,
  captureMode = false,
}: IdentityCardProps) => {
  const gradeBorderColor: { [key: string]: string } = {
    "2": "border-red-700",
    "3": "border-amber-500",
  };

  let borderClass = "";
  if (forceBorder || groupingType === "sinner") {
    const colorClass = gradeBorderColor[identity.grade];
    if (colorClass) {
      borderClass = `border-2 ${colorClass} group-hover:border-2`;
    }
  }

  const sinnerImageElement = (() => {
    type Pos = "top-right" | "bottom-right" | "none";

    const position: Pos = (sinnerImagePosition ??
      (groupingType === "sinner" ? "bottom-right" : "none")) as Pos;

    if (position === "none") return null;

    const sinnerIdx =
      sinnersData.findIndex((s) => s.name === identity.character) + 1;
    if (sinnerIdx <= 0) return null;

    const anchorClass =
      position === "top-right" ? "top-0 right-0" : "bottom-0 right-0";

    // top-right일 때만 '그림자(그라데이션) + padding' 버전
    if (position === "top-right") {
      return (
        <div className={`absolute ${anchorClass} z-20 p-1`}>
          <div className="relative inline-block h-5 w-5">
            <div
              className="absolute inset-[-6px] -z-10 rounded-full overflow-hidden"
              style={{
                background:
                  "radial-gradient(circle at 65% 40%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.7) 60%, transparent 85%)",
                filter: "blur(4px)",
              }}
            />
            <Image
              src={`/assets/profile/logo/${sinnerIdx}.webp`}
              alt={identity.character}
              width={20}
              height={20}
              className="h-5 w-5"
              priority={false}
            />
          </div>
        </div>
      );
    }

    // bottom-right는 단순 배치
    return (
      <Image
        src={`/assets/profile/logo/${sinnerIdx}.webp`}
        alt={identity.character}
        width={20}
        height={20}
        className={`absolute ${anchorClass} z-20`}
        priority={false}
      />
    );
  })();

  const cardContent =
    groupingType === "sinner" ? (
      (() => {
        const belongingKeywords = Object.entries(keywordCategories)
          .filter(([, ids]) => ids.includes(identity.id))
          .map(([keywordName]) => keywordName);

        return (
          <div
            className={`relative w-full h-full rounded-xl overflow-hidden group ${isSelected ? "" : "opacity-50"
              } ${borderClass} transition-all duration-300`}
          >
            <Image
              src={toImageProxyUrl(identity.beforeImage)}
              alt={identity.name}
              fill
              className={`object-contain scale-150 ${isSelected ? "" : "grayscale"
                }`}
              sizes="130px"
              priority={false}
            />

            <div className="absolute top-0 left-0 z-20 flex flex-col p-1 gap-1">
              {belongingKeywords.map((kw) => (
                <div key={kw} className="relative inline-block h-5 w-5">
                  <div
                    className="absolute inset-[-6px] -z-10 rounded-full overflow-hidden"
                    style={{
                      background:
                        "radial-gradient(circle at 65% 40%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.7) 60%, transparent 85%)",
                      filter: "blur(4px)",
                    }}
                  />
                  <Image
                    src={`/assets/keyword/${kw}.webp`}
                    alt={kw}
                    width={20}
                    height={20}
                    className="h-5 w-5"
                    priority={false}
                  />
                </div>
              ))}
            </div>
            {sinnerImageElement}
            <div className="absolute inset-0 bg-black/10" />

            <div className="absolute inset-0 z-30 flex items-center justify-center bg-primary-450 bg-opacity-90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
              <span className="text-primary-100 text-sm text-center break-keep">
                {identity.name}
              </span>
            </div>
          </div>
        );
      })()
    ) : (
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden ${isSelected ? "" : "opacity-50"
          } ${borderClass}`}
      >
        <Image
          src={toImageProxyUrl(identity.beforeImage)}
          alt={identity.name}
          fill
          className={`object-contain scale-150 ${isSelected ? "" : "grayscale"
            }`}
          sizes="130px"
          priority={false}
        />
        {sinnerImageElement}
        <div className="absolute inset-0 bg-black/10" />

        <div
          className={
            captureMode
              ? "absolute bottom-0 left-0 right-0 z-10 bg-primary-400 px-[2px] py-[2px]"
              : "absolute bottom-0 left-0 right-0 z-10 bg-primary-400 px-[1px] py-[2px]"
          }
        >
          <span
            className={`block ${captureMode ? " -translate-y-2 text-xs leading-[1.35]" : "text-sm leading-tight"
              } tracking-tight break-keep text-center font-sans ${isSelected ? "text-primary-100" : "text-primary-200"
              }`}
          >
            {identity.name}
          </span>
        </div>
      </div>
    );

  return (
    <li className="w-[130px] h-[90px]">
      {handleSelect ? (
        <button
          type="button"
          className="w-full h-full"
          onClick={() => handleSelect(identity)}
        >
          {cardContent}
        </button>
      ) : (
        cardContent
      )}
    </li>
  );
};

export default IdentityCard;
