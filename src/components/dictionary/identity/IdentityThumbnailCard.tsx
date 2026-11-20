import Link from "next/link";
import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";
import sinners from "@/constants/sinners.json";

interface IdentityThumbnailCardProps {
  id: number;
  grade: number;
  name: string;
  character: string;
  imageBefore: string;
  imageAfter: string;
}

/** 시안의 세로 포스터 카드 (202×284 프레임, 181×269 이미지 영역) */
const IdentityThumbnailCard = ({
  id,
  grade,
  name,
  character,
  imageBefore,
  imageAfter,
}: IdentityThumbnailCardProps) => {
  const imageSrc = imageBefore || imageAfter;
  // character가 수감자 이름이면 우상단 로고로 사용 (sinners.json 순서 = 로고 파일 번호)
  const sinnerIndex = sinners.findIndex((sinner) => sinner.name === character);

  return (
    <Link href={`/identity/${id}`} className="block">
      <div className="relative aspect-[202/284] border border-[#F9A32A] px-[5.2%] py-[3.7%] transition-transform hover:scale-105">
        {imageSrc ? (
          <SkeletonImage
            src={imageSrc}
            alt={name}
            wrapperClassName="h-full w-full overflow-hidden rounded-[1px]"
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

        {/* 하단 이름 오버레이 */}
        <div className="absolute inset-x-[5.2%] bottom-[3.7%] flex flex-col items-center bg-gradient-to-t from-black/90 via-black/50 to-transparent px-2 pb-2 pt-8 text-center text-primary-100">
          <span className="line-clamp-3 break-keep text-[0.8rem] leading-tight">
            {name}
          </span>
          <span className="text-[0.7rem] leading-tight text-primary-200">
            {character}
          </span>
        </div>

        {/* TODO(데이터 부족): 시안의 좌상단 아이콘 3개는 스킬 자원 추정 — 필드가 없어 임시로 등급 이미지를 표시. 자원 데이터 확정 시 교체 */}
        <Image
          src={`/assets/common/${grade}.webp`}
          alt={`grade-${grade}`}
          width={40}
          height={28}
          style={{ width: 40, height: 28 }}
          className="absolute left-[8%] top-[6%] object-contain"
          loading="lazy"
        />

        {/* 우상단 수감자 로고 (시안 52px, opacity 0.7 — 프레임 밖으로 일부 돌출) */}
        {sinnerIndex >= 0 && (
          <Image
            src={`/assets/profile/logo/${sinnerIndex + 1}.webp`}
            alt={character}
            width={52}
            height={52}
            unoptimized
            className="absolute -right-[6.7%] -top-[3.3%] w-1/4 object-contain opacity-70"
            loading="lazy"
          />
        )}
      </div>
    </Link>
  );
};

export default IdentityThumbnailCard;
