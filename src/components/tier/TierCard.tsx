import { TierData } from "@/interfaces/identity";
import Link from "next/link";
import Image from "next/image";

// 발푸밤
// 지정: 적슈(119), 탕루(132), 탕히스(131), 절쟈(152), 죽나상(120), 증돈(153), 후파우(13), 새벽싱(103), 마티스(83)
const walpurgisIds = [119, 132, 131, 152, 120, 153, 13, 103, 83];

const walpurgisON = false;

// 이번 시즌 자판기 획득 불가(전 시즌 인격에서 통상 제외)
const previousSeasonIds = [123, 124, 125, 126, 127, 128, 130, 134, 138];

// 이번 시즌 추출 및 자판기 획득 불가(전 시즌 이벤트 인격)
const previousEvent = [140, 133, 135, 136, 141, 156]; // 멀파우, 멀히스, 탐루, 유슈, 묘슈, 묘티스, 닭싱

const TierCard = ({ data, isSync }: { data: TierData; isSync: boolean }) => {
  const isWalpurgis = walpurgisIds.includes(data.id);
  const isPreviousSeason = previousSeasonIds.includes(data.id);
  const isPreviousEvent = previousEvent.includes(data.id);

  // walpurgisON이 false이고 walpurgis id인 경우 null 반환
  if (!walpurgisON && isWalpurgis) {
    return null;
  }

  const getBottomStripClass = () => {
    if (isWalpurgis) return "bg-green-900";
    if (isPreviousSeason) return "bg-yellow-700";
    if (isPreviousEvent) return "bg-red-900";
    return "";
  };

  return (
    <Link href={`/identity/${data.id}`}>
      <li key={data.id} className="relative md:h-24 md:w-40">
        {/* 하단 상태 스트립 (발푸밤/자판기 교환불가/이번 시즌 획득불가) */}
        {getBottomStripClass() && (
          <div
            className={`absolute bottom-0 left-0 right-0 h-1.5 ${getBottomStripClass()} z-20`}
          />
        )}

        <div className="h-full w-full overflow-hidden flex items-center justify-center">
          <Image
            src={
              isSync ? data.afterImage.trimEnd() : data.beforeImage.trimEnd()
            }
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
        {/* 전체 가로 그라디언트 (좌→우 0~100) */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/0 via-black/40 to-black/80" />
        {/* 오른쪽 정렬 텍스트 영역 */}
        <div className="absolute inset-y-0 right-0 z-30 w-1/2 flex flex-col items-end justify-center text-primary-100 text-right text-[19px] leading-tight tracking-tighter md:text-xs font-sans pr-2">
          <span className="w-full pr-1 whitespace-normal break-words">
            {data.name}
          </span>
          <span className="w-full pr-1 whitespace-normal break-words">
            {data.character}
          </span>
        </div>
      </li>
    </Link>
  );
};

export default TierCard;
