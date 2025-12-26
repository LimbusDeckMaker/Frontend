import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";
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
}: IdentityCardProps) => {
  const gradeBorderColor: { [key: string]: string } = {
    "2": "border-red-700",
    "3": "border-amber-500",
  };

  let borderClass = "";
  if (groupingType === "sinner") {
    const colorClass = gradeBorderColor[identity.grade];
    if (colorClass) {
      borderClass = `border-2 ${colorClass} group-hover:border-2`;
    }
  }

  const cardContent =
    groupingType === "sinner" ? (
      (() => {
        const belongingKeywords = Object.entries(keywordCategories)
          .filter(([_, ids]) => ids.includes(identity.id))
          .map(([keywordName, _]) => keywordName);

        return (
          <div
            className={`relative w-full h-full rounded-xl overflow-hidden group ${
              isSelected ? "" : "opacity-50"
            } ${borderClass} transition-all duration-300`}
          >
            <Image
              src={identity.beforeImage.trimEnd()}
              alt={identity.name}
              fill
              className={`object-contain scale-150 ${
                isSelected ? "" : "grayscale"
              }`}
              sizes="130px"
              priority={false}
            />

            {/* Keyword Images */}
            <div className="absolute top-0 left-0 z-20 flex flex-col p-1 gap-1">
              {belongingKeywords.map((kw) => (
                <Image
                  key={kw}
                  src={`/assets/keyword/${kw}.webp`}
                  alt={kw}
                  width={20}
                  height={20}
                  className="h-5 w-5"
                  priority={false}
                />
              ))}
            </div>

            {identity.grade && (
              <Image
                src={`/assets/common/${identity.grade}.webp`}
                alt={`Grade ${identity.grade}`}
                width={30}
                height={30}
                className="absolute top-0 right-0 z-20 h-[25px] w-auto"
                priority={false}
              />
            )}
            {/* Sinner logo */}
            {(() => {
              const sinnerIdx =
                sinnersData.findIndex((s) => s.name === identity.character) + 1;
              return (
                sinnerIdx > 0 && (
                  <Image
                    src={`/assets/profile/logo/${sinnerIdx}.webp`}
                    alt={identity.character}
                    width={20}
                    height={20}
                    className="absolute bottom-0 right-0 z-20"
                    priority={false}
                  />
                )
              );
            })()}
            <div className="absolute inset-0 bg-black/10" />

            <div className="absolute inset-0 flex items-center justify-center bg-primary-450 bg-opacity-90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
              <span className="text-primary-100 text-sm text-center break-keep">
                {identity.name}
              </span>
            </div>
          </div>
        );
      })()
    ) : (
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden ${
          isSelected ? "" : "opacity-50"
        }`}
      >
        {/* 🔹 이미지: 카드 전체 배경 */}
        <Image
          src={identity.beforeImage.trimEnd()}
          alt={identity.name}
          fill
          className={`object-contain scale-150 ${
            isSelected ? "" : "grayscale"
          }`}
          sizes="130px"
          priority={false}
        />

        {/* 🔹 (선택) 텍스트 가독성용 오버레이 */}
        <div className="absolute inset-0 bg-black/10" />

        {/* 🔹 이름 영역 */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-primary-400 px-[1px] py-[2px]">
          <span
            className={`block text-sm leading-tight tracking-tight break-keep text-center font-sans ${
              isSelected ? "text-primary-100" : "text-primary-200"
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
