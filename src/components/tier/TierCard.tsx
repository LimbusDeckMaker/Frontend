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
    if (isWalpurgis)
      return "bg-gradient-to-t from-green-900 via-green-900/60 to-transparent";
    if (isRecentEvent)
      return "bg-gradient-to-t from-red-900 via-red-900/60 to-transparent";
    if (isPreviousSeason)
      return "bg-gradient-to-t from-yellow-700 via-yellow-700/60 to-transparent";
    return "";
  };

  return (
    <Link key={data.id} href={`/identity/${data.id}`}>
      <li className="relative aspect-[5/7] w-full overflow-hidden">
        {/* 배경 이미지 */}
        <div className="absolute inset-0 z-0 h-full w-full">
          {data.afterImage?.trim() ? (
            <Image
              src={data.afterImage.trimEnd()}
              alt={data.name}
              className="h-full w-full object-cover object-center"
              width={1024}
              height={1024}
              quality={1}
              loading="lazy"
              placeholder="blur"
              blurDataURL="/images/placeholder.jpg"
              sizes="(max-width: 768px) 100vw, 512px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-primary-500 text-center font-title text-[17px] text-primary-100">
              이미지 준비중
            </div>
          )}
        </div>

        {/* 하단 그라데이션 오버레이 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/5 bg-gradient-to-t from-black via-black/70 to-transparent" />

        {/* 타입별 컬러 그라데이션 (발푸밤/이벤트/이전시즌) — 이름 텍스트 아래 */}
        {getBottomStripClass() && (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-3 ${getBottomStripClass()}`}
          />
        )}

        {/* 하단 텍스트 - 어절 단위 개행 (한글 단어 유지) */}
        <div className="absolute inset-x-0 bottom-0 z-30 px-2 pb-3">
          <span className="block break-keep text-right font-title text-[17px] leading-tight text-primary-100">
            {data.name}
          </span>
        </div>
      </li>
    </Link>
  );
};

export default TierCard;
