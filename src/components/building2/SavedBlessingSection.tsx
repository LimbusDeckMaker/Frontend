import Image from "next/image";
import { ATTACK_ITEMS } from "./constants";
import SavedGiftIcon from "./SavedGiftIcon";

export default function SavedBlessingSection({
  starTotal,
}: {
  starTotal: number;
}) {
  return (
    <section className="relative ml-[16px] mt-[40px] h-[120px] w-[1230px] rounded-[1px] bg-primary-500">
      <div className="absolute left-[31px] top-[26px] grid grid-cols-5 gap-x-[5px] gap-y-[5px]">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className={`flex h-[32px] w-[82px] items-center justify-center rounded-[1px] text-2xl font-bold leading-[29px] text-primary-100 ${
              index === 1 || index === 7 || index === 8
                ? "bg-primary-200"
                : "bg-primary-400"
            }`}
          >
            {index === 1 ? "+" : index === 8 ? "++" : ""}
          </div>
        ))}
      </div>

      <Image
        src={ATTACK_ITEMS[0].icon}
        alt=""
        width={67}
        height={57}
        className="absolute left-[404px] top-[31px] h-[57px] w-[67px] rounded-[1px] object-contain"
      />

      <div className="absolute left-[501px] top-[17px] flex gap-[9px]">
        {Array.from({ length: 3 }).map((_, index) => (
          <SavedGiftIcon key={index} isSelected={index === 2} />
        ))}
      </div>

      <div className="absolute left-[782px] top-[17px] flex w-[49px] flex-col items-center">
        <Image
          src="/assets/building/star.png"
          alt=""
          width={49}
          height={49}
          className="h-[49px] w-[49px]"
        />
        <span className="mt-[-1px] text-2xl leading-[29px] text-primary-100">
          {starTotal || 1331}
        </span>
      </div>

      <div className="absolute left-[863px] top-[22px] flex gap-[10px]">
        {Array.from({ length: 3 }).map((_, index) => (
          <SavedGiftIcon key={index} size="large" isSelected />
        ))}
      </div>
    </section>
  );
}
