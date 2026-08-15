import Image from "next/image";
import type { PackDto } from "@/api/deckBuildingApi";

export default function SavedPackGrid({
  selectedPacks,
  onOpenPack,
}: {
  selectedPacks: (PackDto | null)[];
  onOpenPack: (floorIndex: number) => void;
}) {
  return (
    <section className="ml-[17px] mt-[50px] w-[1229px]">
      <div className="mb-[20px] flex justify-end">
        <button
          type="button"
          className="flex h-[24px] items-center gap-[10px] text-pc-body leading-[23px] text-primary-200"
        >
          <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-primary-200 bg-primary-200 text-primary-450">
            ✓
          </span>
          팩 크게보기
        </button>
      </div>
      <div className="grid w-[1228px] grid-cols-[repeat(5,240px)] gap-x-[7px] gap-y-[35px]">
        {selectedPacks.map((pack, index) => (
          <SavedPackCard
            key={index}
            index={index + 1}
            pack={pack}
            onClick={() => onOpenPack(index)}
          />
        ))}
      </div>
    </section>
  );
}

function SavedPackCard({
  index,
  pack,
  onClick,
}: {
  index: number;
  pack: PackDto | null;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${index}층 테마팩 선택`}
      onClick={onClick}
      className="relative h-[147px] w-full overflow-hidden bg-primary-500 text-left"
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
          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-primary-500 via-primary-500/85 to-transparent px-[10px] pb-[12px] pt-[58px]">
            <p className="text-center text-xl font-bold leading-[24px] text-primary-100">
              {pack.name}
            </p>
            <p className="mt-[2px] text-center text-pc-caption leading-[15px] text-primary-200">
              {pack.nameEn}
            </p>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center border border-dashed border-primary-300">
          <span className="text-pc-pack-plus font-normal leading-none text-primary-200">
            +
          </span>
        </div>
      )}
    </button>
  );
}
