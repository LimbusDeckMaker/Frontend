import Link from "next/link";
import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";
import sinners from "@/constants/sinners.json";
import ResourceBadge from "../ResourceBadge";

interface IdentityThumbnailCardProps {
  id: number;
  grade: number;
  name: string;
  /** 수감자 이름 — 텍스트로는 표시하지 않고 우상단 로고 선택에만 사용 */
  character: string;
  /** 목록에서 고른 identity_info 이미지(3동기화 일러스트 토글 반영) — 없으면 imageBefore → imageAfter 순으로 fallback */
  imageZoom?: string | null;
  imageBefore: string;
  imageAfter: string;
  /** 7대 키워드 중 해당 인격이 가진 것 */
  mainKeyword: string[];
  /** 카드를 눌렀을 때 */
  onSelect?: () => void;
}

/** 등급별 프레임 색 — Tailwind가 정적 클래스만 생성하므로 전체 클래스명을 나열 */
const BORDER_CLASS_BY_GRADE: Record<number, string> = {
  1: "border-primary-200",
  2: "border-grade-border-2",
  3: "border-grade-border-3",
};

const MAX_KEYWORD_BADGES = 3;
/** 시안 x좌표(18/50/82px)를 프레임 폭(202px) 기준 %로 환산 */
const RESOURCE_BADGE_LEFT = ["left-[8.7%]", "left-[24.5%]", "left-[40.3%]"];

/** 시안의 세로 포스터 카드 (202×284 프레임, 181×269 이미지 영역) */
const IdentityThumbnailCard = ({
  id,
  grade,
  name,
  character,
  imageZoom,
  imageBefore,
  imageAfter,
  mainKeyword,
  onSelect,
}: IdentityThumbnailCardProps) => {
  const imageSrc = imageZoom || imageBefore || imageAfter;
  // sinners.json 순서 = 로고 파일 번호
  const sinnerIndex = sinners.findIndex((sinner) => sinner.name === character);

  return (
    <Link href={`/identity/${id}`} className="block" onClick={onSelect}>
      <div
        className={`relative aspect-[202/284] border ${
          BORDER_CLASS_BY_GRADE[grade] ?? BORDER_CLASS_BY_GRADE[1]
        } px-[5.2%] py-[3.7%] transition-transform hover:scale-105`}
      >
        {/* 이미지 영역 — 폰트 크기는 이 박스 폭(cqw) 기준으로 시안(181px 폭에서 18px)에 비례 */}
        <div className="relative h-full w-full overflow-hidden rounded-[1px] [container-type:inline-size]">
          {imageSrc ? (
            <SkeletonImage
              src={imageSrc}
              alt={name}
              wrapperClassName="h-full w-full overflow-hidden"
              className="object-cover"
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

          {/* 인격명 — 우측 정렬, 우 6.4% · 하 6% 여백, 최대 폭 72% (시안 text bbox 기준).
              시안 폰트는 outline이라 글자 비율(획 두께/자폭)을 실측하고 렌더를 겹쳐 비교해 Pretendard Bold(700)로 판정(600과 700 사이, 시각적으로 700이 근접):
              ≈21px(181px 폭 기준 11.6cqw), 줄간격 24.4px(1.16), 자간 0.1em. -mr은 마지막 글자 뒤 자간 보정 */}
          <span className="absolute bottom-[6%] right-[6.4%] -mr-[0.1em] max-w-[72%] break-keep text-right font-pretendard-bold text-[length:11.6cqw] leading-[1.16] tracking-[0.1em] text-primary-100 [text-shadow:1px_1px_0_#000]">
            {name}
          </span>
        </div>

        {/* 좌상단 7대 키워드 아이콘 최대 3개 (시안 27px, 32px 간격).
            TODO(시안 확인 필요): mainKeyword는 최대 7개가 올 수 있으나 시안 슬롯은 3개 — 현재는 keyword 순서대로 앞 3개 */}
        {mainKeyword.slice(0, MAX_KEYWORD_BADGES).map((name, index) => (
          <ResourceBadge
            key={name}
            name={name}
            src={`/assets/keyword/${name}.webp`}
            className={`absolute top-[5.1%] w-[13.4%] ${RESOURCE_BADGE_LEFT[index]}`}
          />
        ))}

        {/* 우상단 수감자 로고 (시안 52px, opacity 0.7, 뒤에 블러 처리된 검정 원 — 프레임 밖으로 일부 돌출) */}
        {sinnerIndex >= 0 && (
          <div className="absolute -right-[6.7%] -top-[3.3%] aspect-square w-[25.7%]">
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
      </div>
    </Link>
  );
};

export default IdentityThumbnailCard;
