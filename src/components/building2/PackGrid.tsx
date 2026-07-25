import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { PackDto, PackDetailDto } from "@/api/deckBuildingApi";
import { getPackDetail } from "@/api/deckBuildingApi";
import { GIFT_ICON } from "./constants";

export default function PackGrid({
  selectedPacks,
  onOpenPack,
}: {
  selectedPacks: (PackDto | null)[];
  onOpenPack: (floorIndex: number) => void;
}) {
  const [isShowingPackGifts, setIsShowingPackGifts] = useState(true);

  return (
    <section className="mt-[70px]">
      <div className="mb-[9px] flex justify-end">
        <button
          type="button"
          onClick={() => setIsShowingPackGifts((value) => !value)}
          className="flex items-center gap-[10px] text-[19px] text-[#996633]"
        >
          <span
            className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[#996633] ${
              isShowingPackGifts
                ? "bg-[#996633] text-[#281910]"
                : "bg-transparent text-transparent"
            }`}
          >
            ✓
          </span>
          팩에깊 표기
        </button>
      </div>
      <div className="grid w-full grid-cols-5 gap-x-[8px] gap-y-[35px]">
        {selectedPacks.map((pack, index) => (
          <PackCard
            key={index}
            index={index + 1}
            pack={pack}
            isShowingGifts={isShowingPackGifts}
            onClick={() => onOpenPack(index)}
          />
        ))}
      </div>
    </section>
  );
}

function PackCard({
  index,
  pack,
  isShowingGifts,
  onClick,
}: {
  index: number;
  pack: PackDto | null;
  isShowingGifts: boolean;
  onClick: () => void;
}) {
  const { data: packDetail } = useQuery({
    queryKey: ["packDetail", pack?.id],
    queryFn: () => getPackDetail(pack!.id),
    enabled: !!pack && isShowingGifts,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const packGifts = packDetail?.egoGiftList ?? [];

  return (
    <button
      type="button"
      aria-label={`${index}층 테마팩 선택`}
      onClick={onClick}
      className="relative h-[386px] w-full overflow-visible bg-transparent pt-[34px] text-left"
    >
      <div className="absolute left-0 top-[-48px] z-30 font-number text-[115px] leading-none text-[#6d421a] opacity-30">
        {index}
      </div>
      <div
        className={`relative h-full w-full overflow-hidden bg-[#170c0a] ${
          pack ? "" : "border border-dashed border-[#6d421a]"
        }`}
      >
        {pack ? (
          <>
            {pack.image && (
              <Image
                src={pack.image}
                alt={pack.name}
                fill
                sizes="245px"
                className="object-cover"
                style={{ objectPosition: "center top" }}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#170c0a] via-[#170c0a]/85 to-transparent px-[10px] pb-[12px] pt-[70px]">
              <p className="text-[20px] font-bold leading-[24px] text-[#ffd7ac]">
                {pack.name}
              </p>
              <p className="mt-[2px] text-[12px] leading-[15px] text-[#996633]">
                {pack.nameEn}
              </p>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[72px] font-normal leading-none text-[#996633]">
              +
            </span>
          </div>
        )}
        {pack && isShowingGifts && packGifts.length > 0 && (
          <div className="absolute left-[7px] right-[7px] top-[7px] z-10 grid grid-cols-4 gap-[5px]">
            {packGifts.map((gift) => (
              <PackGiftIcon key={gift.id} image={gift.image} name={gift.name} />
            ))}
          </div>
        )}
      </div>
    </button>
  );
}

function PackGiftIcon({ image, name }: { image: string; name: string }) {
  return (
    <div className="relative aspect-square w-full shrink-0 border-[4px] border-[#281910] bg-[#3a2716]">
      {image ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes="48px"
          className="object-contain p-[3px]"
        />
      ) : (
        <Image
          src={GIFT_ICON}
          alt=""
          fill
          sizes="48px"
          className="p-[9px] opacity-35 grayscale"
        />
      )}
    </div>
  );
}
