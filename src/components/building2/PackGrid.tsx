import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPackDetail } from "@/api/deckBuildingApi";
import type { PackDto } from "@/api/deckBuildingApi";
import { GIFT_ICON } from "./constants";

export default function PackGrid({
  selectedPacks,
  onOpenPack,
}: {
  selectedPacks: (PackDto | null)[];
  onOpenPack: (floorIndex: number) => void;
}) {
  const [isShowingPackGifts, setIsShowingPackGifts] = useState(true);
  const packRows = [
    selectedPacks.slice(0, 5),
    selectedPacks.slice(5, 10),
    selectedPacks.slice(10, 15),
  ];

  return (
    <section className="relative ml-[16px] mt-[5px] h-[1646px] w-[1230px]">
      <button
        type="button"
        onClick={() => setIsShowingPackGifts((value) => !value)}
        className="absolute right-0 top-[77px] z-20 flex h-[24px] items-center gap-[10px] text-pc-body leading-[23px] text-primary-200"
      >
        <span
          className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border border-primary-200 ${
            isShowingPackGifts
              ? "bg-primary-200 text-primary-450"
              : "bg-transparent text-transparent"
          }`}
        >
          ✓
        </span>
        팩에깊 표기
      </button>

      <div className="space-y-[35px]">
        {packRows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="grid h-[525px] grid-cols-[repeat(5,240px)] gap-x-[7px]"
          >
            {row.map((pack, index) => {
              const packIndex = rowIndex * 5 + index;
              return (
                <PackCard
                  key={packIndex}
                  index={packIndex + 1}
                  pack={pack}
                  isShowingGifts={isShowingPackGifts}
                  onClick={() => onOpenPack(packIndex)}
                />
              );
            })}
          </div>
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
      className="relative h-[525px] w-[240px] overflow-visible bg-transparent pt-[112px] text-left"
    >
      <div className="absolute left-0 top-0 z-30 font-number text-pc-pack-index leading-[162px] text-primary-300 opacity-30">
        {index}
      </div>
      <div
        className={`relative h-[413px] w-full overflow-hidden bg-primary-500 ${
          pack ? "" : "border border-dashed border-primary-300"
        }`}
      >
        {pack ? (
          <>
            {pack.image && (
              <Image
                src={pack.image}
                alt={pack.name}
                fill
                sizes="240px"
                className="object-cover"
                style={{ objectPosition: "center top" }}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-primary-500 via-primary-500/85 to-transparent px-[10px] pb-[12px] pt-[70px]">
              <p className="text-xl font-bold leading-[24px] text-primary-100">
                {pack.name}
              </p>
              <p className="mt-[2px] text-pc-caption leading-[15px] text-primary-200">
                {pack.nameEn}
              </p>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-pc-pack-plus font-normal leading-none text-primary-200">
              +
            </span>
          </div>
        )}
        {pack && isShowingGifts && packGifts.length > 0 && (
          <div className="absolute left-[7px] right-[7px] top-[7px] z-10 grid grid-cols-3 gap-[5px]">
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
    <div className="relative aspect-square w-full shrink-0 border-[4px] border-primary-450 bg-primary-400">
      {image ? (
        <Image
          src={image}
          alt={name}
          fill
          sizes="70px"
          className="object-contain p-[3px]"
        />
      ) : (
        <Image
          src={GIFT_ICON}
          alt=""
          fill
          sizes="70px"
          className="p-[9px] opacity-35 grayscale"
        />
      )}
    </div>
  );
}
