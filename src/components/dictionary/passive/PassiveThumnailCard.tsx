import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";
import KeywordHighlighted from "@/components/detail/KeywordHighlighted";
import useGetEngName from "@/hooks/useGetEngName";
import sinners from "@/constants/sinners.json";
import { IdentitySkillLevelInfo } from "@/interfaces/passive";

export interface PassiveThumbnailCardProps {
  sinnerName: string;
  identityName: string;
  afterProfileImage: string;
  identitySkillLevelInfos: IdentitySkillLevelInfo[];
}

/** 동기화 토글 제거(시안 없음) — 3 동기화 서포트 패시브 기준으로 표시 */
const SYNC_LEVEL = 3;

/**
 * 시안의 가로 카드 (1130×253 프레임).
 * PC는 왼쪽 이미지 영역(341px)을 사선 틈(폭 24px)으로 자르고, 틈은 프레임 테두리까지 관통한다.
 * 틈 좌표는 시안 실측: 상단 x 306~330px, 하단 x 248~272px (프레임 기준).
 */
const PassiveThumbnailCard = ({
  sinnerName,
  identityName,
  afterProfileImage,
  identitySkillLevelInfos,
}: PassiveThumbnailCardProps) => {
  const getEngName = useGetEngName();

  const skill =
    identitySkillLevelInfos
      .find((lvl) => lvl.level === SYNC_LEVEL)
      ?.identitySkillInfos.find((s) => s.skillType === "SUPPORT_PASSIVE") ??
    null;

  const activeCondText = skill?.activeCond ?? "";
  const effectText = skill?.effect ?? "";
  const rawEntries = skill?.resource ? Object.entries(skill.resource) : [];
  const firstCount = rawEntries[0]?.[1] ?? 0;
  const shouldSplit = firstCount >= 10 && rawEntries.length > 1;
  const resources: [string, number][] = shouldSplit
    ? rawEntries.map(([key], i) => [
        key,
        i === 0 ? Math.floor(firstCount / 10) : firstCount % 10,
      ])
    : rawEntries;

  // sinners.json 순서 = 로고 파일 번호
  const sinnerIndex = sinners.findIndex((sinner) => sinner.name === sinnerName);

  return (
    <article className="relative flex min-h-[160px] border border-primary-100 p-2.5 lg:min-h-[253px] lg:[clip-path:polygon(0_0,306px_0,248px_100%,272px_100%,330px_0,100%_0,100%_100%,0_100%)]">
      {/* 이미지 영역 — PC: 틈 오른쪽은 primary-500 패널 + 수감자 로고 워터마크 */}
      <div className="relative w-24 shrink-0 self-stretch sm:w-36 lg:w-[341px] lg:bg-primary-500">
        {/* 이미지는 틈 중앙선까지 자르고, 남는 부분은 프레임 clip-path가 틈 폭만큼 잘라낸다 */}
        <div className="absolute inset-0 lg:[clip-path:polygon(0_0,307px_0,249px_100%,0_100%)]">
          {/* TODO(API 미반영): API 응답이 beforeImage로 바뀌면 PassiveData(interfaces/passive.ts) 필드를 교체하고 이 값으로 변경 — 현재는 afterProfileImage를 object-cover로 크롭 */}
          {afterProfileImage ? (
            <SkeletonImage
              src={afterProfileImage}
              alt={identityName}
              wrapperClassName="h-full w-full overflow-hidden"
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 341px, 144px"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-center text-sm">
              이미지 준비중
            </div>
          )}
        </div>

        {/* 수감자 로고 워터마크 (시안 약 115px, 이미지 영역 우하단에서 일부 돌출) */}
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

      {/* 텍스트 영역 */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 py-2 pl-4 pr-2 font-pretendard-regular lg:gap-5 lg:py-6 lg:pl-6 lg:pr-8">
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 break-keep font-pretendard-bold text-base tracking-[0.1em] text-primary-200 lg:text-[22px]">
            {identityName}
          </h3>
          {activeCondText && (
            <span className="shrink-0 font-pretendard-bold text-base tracking-[0.1em] text-primary-200 lg:text-[22px]">
              {activeCondText}
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-4 lg:gap-10">
          {/* KeywordHighlighted 내부 span의 text-sm을 시안 크기로 덮어씀 */}
          <div className="min-w-0 flex-1 break-all tracking-[0.05em] text-primary-100 lg:leading-[25px] [&>span]:text-sm lg:[&>span]:text-[18px]">
            <KeywordHighlighted text={effectText} />
          </div>

          {resources.length > 0 && (
            <ul className="flex shrink-0 flex-col gap-2 lg:gap-3">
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
                      className="size-5 object-contain lg:size-[30px]"
                    />
                    <span className="font-pretendard-bold text-base text-primary-200 lg:text-[22px]">
                      X{count}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
};

export default PassiveThumbnailCard;
