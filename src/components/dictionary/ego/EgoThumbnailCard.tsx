import Link from "next/link";
import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";
import sinners from "@/constants/sinners.json";
import ResourceBadge from "../ResourceBadge";
import useGetEngName from "@/hooks/useGetEngName";
import { RESOURCE_COLOR } from "@/constants/resourceColors";

interface EgoThumbnailCardProps {
  id: number;
  /** "ZAYIN" | "TETH" | "HE" | "WAW" | "ALEPH" */
  grade: string;
  name: string;
  /** 수감자 이름 — 텍스트로는 표시하지 않고 우상단 로고 선택에만 사용 */
  character: string;
  image: string;
  /** 에고죄악 — 첫 자원의 이미지·색이 좌상단 큰 아이콘과 프레임 색이 된다 */
  resources: string[];
  /** 7대 키워드 중 해당 E.G.O가 가진 것 */
  mainKeyword: string[];
  /** 카드를 눌렀을 때 */
  onSelect?: () => void;
}

/** 자원이 없을 때 프레임 색 */
const DEFAULT_FRAME_COLOR = "#F9A32A";
const MAX_KEYWORD_BADGES = 3;
/** 시안 좌표(프레임 202×284 기준 %) — 곡선 프레임을 따라 아래로 갈수록 바깥으로 */
const KEYWORD_BADGE_POSITION = [
  "-left-[0.2%] top-[13.6%]",
  "-left-[6.7%] top-[24.8%]",
  "-left-[6.7%] top-[36.1%]",
];

/** 시안의 캡슐형 E.G.O 카드 (202×284 프레임, 181×269 이미지 영역) */
const EgoThumbnailCard = ({
  id,
  grade,
  name,
  character,
  image,
  resources,
  mainKeyword,
  onSelect,
}: EgoThumbnailCardProps) => {
  const getEngName = useGetEngName();
  const mainResource = resources[0];
  const frameColor = RESOURCE_COLOR[mainResource] ?? DEFAULT_FRAME_COLOR;
  const sinnerIndex = sinners.findIndex((sinner) => sinner.name === character);

  return (
    <Link href={`ego/${id}`} className="block" onClick={onSelect}>
      {/* 프레임 색은 자원(죄악)별 색 (시안 7색) */}
      <div
        style={{ borderColor: frameColor }}
        className="relative aspect-[202/284] rounded-[9999px] border px-[5.2%] py-[3.7%] transition-transform hover:scale-105"
      >
        {/* 이미지 영역 — 폰트 크기는 이 박스 폭(cqw) 기준으로 시안(181px 폭에서 21px)에 비례 */}
        <div className="relative h-full w-full overflow-hidden rounded-[9999px] [container-type:inline-size]">
          {image ? (
            <SkeletonImage
              src={image}
              alt={name}
              wrapperClassName="h-full w-full overflow-hidden"
              className="scale-[1.06] object-cover"
              fill
              sizes="(min-width: 1024px) 20vw, 50vw"
              loading="lazy"
              quality={10}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-center text-sm">
              이미지 준비중
            </div>
          )}

          {/* 시안 그라데이션: 50% 투명 → 70% 검정 70% → 100% 검정 (이미지 영역 전체) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0)_50%,rgba(0,0,0,0.7)_70%,#000_100%)]"
          />

          {/* E.G.O명 — 중앙 정렬, 하 7.8% 여백, 폭 72% (시안 text bbox 기준). 폰트는 인격 카드와 동일(Pretendard Bold, 자간 0.1em) */}
          <span className="absolute inset-x-[14%] bottom-[7.8%] break-keep pl-[0.1em] text-center font-pretendard-bold text-[length:11.6cqw] leading-[1.16] tracking-[0.1em] text-primary-100 [text-shadow:1px_1px_0_#000]">
            {name}
          </span>
        </div>

        {/* 좌상단 큰 자원 아이콘 — 시안은 여백 없이 자른 34×36 이미지. 에셋(256² 캔버스)은 여백이 있어
            시안의 보이는 크기(≈34×36)에 맞추려고 40px 박스(시안 중심 x49,y30 기준)로 키움 */}
        {mainResource && (
          <Image
            src={`/assets/resource/${getEngName(mainResource)}.webp`}
            alt={mainResource}
            width={40}
            height={40}
            unoptimized
            className="absolute left-[7.7%] top-[0.2%] aspect-square w-[19.8%] object-contain"
            loading="lazy"
          />
        )}

        {/* 좌측 7대 키워드 아이콘 최대 3개 (시안 27px, 프레임 곡선을 따라 배치) */}
        {mainKeyword.slice(0, MAX_KEYWORD_BADGES).map((keywordName, index) => (
          <ResourceBadge
            key={keywordName}
            name={keywordName}
            src={`/assets/keyword/${keywordName}.webp`}
            className={`absolute w-[13.4%] ${KEYWORD_BADGE_POSITION[index]}`}
          />
        ))}

        {/* 우상단 수감자 로고 (시안 52px, opacity 0.7, 뒤에 블러 처리된 검정 원) */}
        {sinnerIndex >= 0 && (
          <div className="absolute -right-[0.2%] top-[2.6%] aspect-square w-[25.7%]">
            <div
              aria-hidden
              className="absolute inset-0 rounded-full bg-black opacity-70 blur-[5px]"
            />
            <Image
              src={`/assets/profile/logo/${sinnerIndex + 1}.webp`}
              alt={character}
              width={52}
              height={52}
              unoptimized
              className="relative h-full w-full object-contain opacity-70"
              loading="lazy"
            />
          </div>
        )}

        {/* 하단 중앙 등급 플레이트 (시안 62×22 — 프레임 아래로 일부 돌출) */}
        <Image
          src={`/assets/common/${grade}.webp`}
          alt={`ego grade ${grade}`}
          width={62}
          height={22}
          unoptimized
          className="absolute left-1/2 top-[94.2%] h-auto w-[30.7%] -translate-x-1/2"
          loading="lazy"
        />
      </div>
    </Link>
  );
};

export default EgoThumbnailCard;
