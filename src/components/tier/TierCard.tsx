import { TierData } from "@/interfaces/identity";
import Link from "next/link";
import Image from "next/image";
import { trackEvent } from "@/lib/analytics";

const TierCard = ({ data, isSync }: { data: TierData; isSync: boolean }) => {
  const SEASON = 7;

  const item = data;

  const isWalpurgis = item.type === "발푸르기스의 밤";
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
    <Link
      key={data.id}
      href={`/identity/${data.id}`}
      onClick={() =>
        trackEvent("select_content", { content_type: "identity", content_id: String(data.id) })
      }
    >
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

        {/* 타입별 컬러 라인 (발푸밤/이벤트/이전시즌) */}
        {getBottomStripClass() && (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1.5 ${getBottomStripClass()}`}
          />
        )}

        {/* 하단 텍스트 - 어절 단위 개행 (한글 단어 유지) */}
        <div className="absolute inset-x-0 bottom-0 z-30 px-2 pb-3">
          <span className="block break-keep text-right font-title text-[10px] md:text-[17px] leading-tight text-primary-100">
            {data.name}
          </span>
        </div>
      </li>
    </Link>
  );
};

export default TierCard;
