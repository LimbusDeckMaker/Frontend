import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";
import KeywordHighlighted from "@/components/detail/KeywordHighlighted";
import useGetEngName from "@/hooks/useGetEngName";
import sinners from "@/constants/sinners.json";
import { IdentitySkillLevelInfo } from "@/interfaces/passive";

export interface PassiveThumbnailCardProps {
  sinnerName: string;
  identityName: string;
  /** 카드 이미지 — 없으면 afterProfileImage로 fallback */
  beforeImage?: string | null;
  afterProfileImage: string;
  identitySkillLevelInfos: IdentitySkillLevelInfo[];
}

/** 동기화 토글 제거(시안 없음) — 3 동기화 서포트 패시브 기준으로 표시 */
const SYNC_LEVEL = 3;

/**
 * PC(lg)는 시안의 가로 카드 (1130×253 프레임).
 * 왼쪽 이미지 영역(341px)을 사선 틈(폭 24px)으로 자르고, 틈은 프레임 테두리까지 관통한다.
 * 틈 좌표는 시안 실측: 상단 x 306~330px, 하단 x 248~272px (프레임 기준).
 *
 * 모바일은 시안의 세로 카드 (173×400 프레임, 2열): 위쪽 이미지(아래 가장자리가 오른쪽으로 올라가는 사선),
 * 이름 → 효과 → 발동조건 → 자원(2열) 순서.
 */
const PassiveThumbnailCard = ({
  sinnerName,
  identityName,
  beforeImage,
  afterProfileImage,
  identitySkillLevelInfos,
}: PassiveThumbnailCardProps) => {
  const imageSrc = beforeImage || afterProfileImage;
  const getEngName = useGetEngName();

  const skill =
    identitySkillLevelInfos
      .find((lvl) => lvl.level === SYNC_LEVEL)
      ?.identitySkillInfos.find((s) => s.skillType === "SUPPORT_PASSIVE") ??
    null;

  const activeCondText = skill?.activeCond ?? "";
  const effectText = skill?.effect ?? "";
  const resources: [string, number][] = (skill?.resource ?? []).map(
    (name, i) => [name, skill?.resQuantity?.[i] ?? 0]
  );

  // sinners.json 순서 = 로고 파일 번호
  const sinnerIndex = sinners.findIndex((sinner) => sinner.name === sinnerName);

  const resourceList = resources.length > 0 && (
    <ul className="order-3 grid grid-cols-2 gap-x-3 gap-y-2 px-1 lg:order-none lg:flex lg:shrink-0 lg:flex-col lg:gap-3 lg:px-0">
      {resources.map(([key, count]) => {
        const resourceEngName = getEngName(key);
        return (
          <li key={key} className="flex items-center gap-1.5">
            <Image
              src={`/assets/resource/${resourceEngName}.webp`}
              alt={key}
              width={30}
              height={30}
              unoptimized
              loading="lazy"
              className="size-6 object-contain lg:size-[30px]"
            />
            {/* 모바일 시안은 소문자 x, PC는 대문자 X */}
            <span className="text-[17px] text-primary-200 lg:font-pretendard-bold lg:text-[22px]">
              <span className="lg:hidden">x</span>
              <span className="hidden lg:inline">X</span>
              {count}
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <article className="relative flex min-h-[400px] flex-col border border-primary-100 p-1 lg:min-h-[253px] lg:flex-row lg:p-2.5 lg:[clip-path:polygon(0_0,306px_0,248px_100%,272px_100%,330px_0,100%_0,100%_100%,0_100%)]">
      {/* 이미지 영역 — 모바일: 위쪽 가로 이미지(사선 아래 가장자리) / PC: 틈 오른쪽은 primary-500 패널 + 수감자 로고 워터마크 */}
      <div className="relative aspect-[162/50.5] w-full shrink-0 lg:aspect-auto lg:w-[341px] lg:self-stretch lg:bg-primary-500">
        {/* 이미지는 틈 중앙선까지 자르고, 남는 부분은 프레임 clip-path가 틈 폭만큼 잘라낸다 */}
        <div className="absolute inset-0 [clip-path:polygon(0_0,100%_0,100%_49.8%,0_100%)] lg:[clip-path:polygon(0_0,307px_0,249px_100%,0_100%)]">
          {imageSrc ? (
            <SkeletonImage
              src={imageSrc}
              alt={identityName}
              wrapperClassName="h-full w-full overflow-hidden"
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 341px, 50vw"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-center text-sm">
              이미지 준비중
            </div>
          )}
        </div>

        {/* 수감자 로고 워터마크 (PC: 시안 약 115px, 이미지 영역 우하단에서 일부 돌출) */}
        {sinnerIndex >= 0 && (
          <Image
            src={`/assets/profile/logo/${sinnerIndex + 1}.webp`}
            alt=""
            aria-hidden
            width={115}
            height={115}
            unoptimized
            loading="lazy"
            className="pointer-events-none absolute -right-[18px] bottom-[6px] hidden size-[115px] object-contain opacity-50 lg:block"
          />
        )}
      </div>

      {/* 모바일 워터마크 (시안 46px, 투명도 0.3) — 이미지 사선 아래쪽에서만 보이게 자름 */}
      {sinnerIndex >= 0 && (
        <Image
          src={`/assets/profile/logo/${sinnerIndex + 1}.webp`}
          alt=""
          aria-hidden
          width={46}
          height={46}
          unoptimized
          loading="lazy"
          className="pointer-events-none absolute right-[7px] top-[23px] size-[46px] object-contain opacity-30 [clip-path:polygon(0_17.5px,100%_10.3px,100%_100%,0_100%)] lg:hidden"
        />
      )}

      {/* 텍스트 영역 — 모바일: 이름 / 효과 / 발동조건 / 자원(맨 아래) 세로 배치 */}
      <div className="flex min-w-0 flex-1 flex-col px-[11px] pb-3.5 pt-5 font-pretendard-regular lg:gap-5 lg:px-0 lg:py-6 lg:pl-6 lg:pr-8">
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 break-keep font-pretendard-regular text-[17px] leading-[23px] text-primary-200 lg:font-pretendard-bold lg:text-[22px] lg:leading-normal lg:tracking-[0.1em]">
            {identityName}
          </h3>
          {activeCondText && (
            <span className="hidden shrink-0 font-pretendard-bold text-[22px] tracking-[0.1em] text-primary-200 lg:inline">
              {activeCondText}
            </span>
          )}
        </div>

        {/* 모바일에서는 효과·발동조건·자원이 세로 흐름의 형제가 되도록 contents로 풀어 둔다 */}
        <div className="contents lg:flex lg:items-start lg:justify-between lg:gap-10">
          {/* KeywordHighlighted 내부 span의 text-sm을 시안 크기로 덮어씀 */}
          <div className="order-1 mt-2.5 min-w-0 flex-1 break-all text-primary-100 leading-[23px] lg:order-none lg:mt-0 lg:leading-[25px] lg:tracking-[0.05em] [&>span]:text-[17px] [&>span]:text-primary-100 lg:[&>span]:text-brown-100 lg:[&>span]:text-[18px]">
            <KeywordHighlighted text={effectText} />
          </div>

          {activeCondText && (
            <span className="order-2 mt-auto px-1 pt-5 text-[17px] leading-[23px] text-primary-200 lg:hidden">
              {activeCondText}
            </span>
          )}

          {resourceList}
        </div>
      </div>
    </article>
  );
};

export default PassiveThumbnailCard;
