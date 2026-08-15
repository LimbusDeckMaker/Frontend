import Image from "next/image";
import { GIFT_ICON } from "./constants";

export default function SavedGiftIcon({
  size = "default",
  isSelected = false,
}: {
  size?: "default" | "large";
  isSelected?: boolean;
}) {
  const boxSize = size === "large" ? "size-[69px]" : "h-[70px] w-[68px]";
  const imageSize = size === "large" ? "size-[56px]" : "size-[60px]";
  const imageOffset =
    size === "large" ? "left-[6px] top-[7px]" : "left-[4px] top-[8px]";

  return (
    <div
      className={`relative ${boxSize} rounded-[1px] ${
        isSelected ? "bg-primary-300" : "bg-primary-400"
      }`}
    >
      <Image
        src={GIFT_ICON}
        alt=""
        width={60}
        height={60}
        className={`absolute ${imageOffset} ${imageSize} rounded-[1px] object-contain`}
      />
      <span className="absolute left-0 top-[-3px] text-2xl font-bold leading-none text-primary-100">
        IV
      </span>
    </div>
  );
}
