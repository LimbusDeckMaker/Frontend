import { TierData } from "@/interfaces/identity";
import Link from "next/link";
import Image from "next/image";

const TierCard = ({ data, isSync }: { data: TierData; isSync: boolean }) => {
  const SEASON = 7;

  const item = data;

  const isWalpurgis = item.type === "발푸르기스의 밤";

  // '이벤트' 이면서 season이 SEASON-1일 때만 true
  const isRecentEvent =
    item.type === "이벤트" && [SEASON - 1].includes(item.season);

  const isPreviousSeason = item.beforeSeason === true;
  const isNormal = item.type === "상시";

  const getBottomStripClass = () => {
    if (isNormal) return "";
    if (isWalpurgis) return "bg-green-900";
    if (isRecentEvent) return "bg-red-900";
    if (isPreviousSeason) return "bg-yellow-700";
    return "";
  };
  return (
    <Link key={data.id} href={`/identity/${data.id}`}>
      <li className="relative aspect-[5/3] w-full">
        {getBottomStripClass() && (
          <div
            className={`absolute bottom-0 left-0 right-0 h-1.5 ${getBottomStripClass()} z-20`}
          />
        )}

        <div className="flex h-full w-full items-center justify-center overflow-hidden">
          <Image
            src={data.beforeImage?.trimEnd() ?? ""}
            alt={data.name}
            className="min-h-full min-w-full object-center"
            width={1024}
            height={1024}
            quality={1}
            loading="lazy"
            placeholder="blur"
            blurDataURL="/images/placeholder.jpg"
            sizes="(max-width: 768px) 100vw, 512px"
          />
        </div>

        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/0 via-black/40 to-black/80" />
        <div className="absolute inset-y-0 right-0 z-30 flex w-1/2 flex-col items-end justify-center text-right font-sans text-lg leading-tight tracking-tighter text-primary-100 md:text-xs">
          <span className="w-full whitespace-normal break-words pr-1 font-sansBold text-xs md:text-[14px]">
            {data.name}
          </span>
        </div>
      </li>
    </Link>
  );
};

export default TierCard;
