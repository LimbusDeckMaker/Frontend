import Image from "next/image";
import { Identity } from "@/interfaces/identity";

interface IdentityCardProps {
  identity: Identity;
  isSelected?: boolean;
  handleSelect?: (identity: Identity) => void;
}

const IdentityCard = ({
  identity,
  isSelected = true,
  handleSelect,
}: IdentityCardProps) => {
  const cardContent = (
    <div
      className={`relative w-full h-full rounded-xl overflow-hidden ${
        isSelected ? "" : "opacity-50"
      }`}
    >
      {/* 🔹 이미지: 카드 전체 배경 */}
      <Image
        src={identity.beforeImage.trimEnd()}
        alt={identity.name}
        fill
        className={`object-contain scale-150 ${isSelected ? "" : "grayscale"}`}
        sizes="130px"
        priority={false}
      />

      {/* 🔹 (선택) 텍스트 가독성용 오버레이 */}
      <div className="absolute inset-0 bg-black/10" />

      {/* 🔹 이름 영역 */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-primary-400 px-[1px] py-[2px]">
        <span
          className={`block text-sm leading-tight tracking-tight break-keep text-center font-sans ${
            isSelected ? "text-primary-100" : "text-primary-200"
          }`}
        >
          {identity.name}
        </span>
      </div>
    </div>
  );

  return (
    <li className="w-[130px] h-[90px]">
      {handleSelect ? (
        <button
          type="button"
          className="w-full h-full"
          onClick={() => handleSelect(identity)}
        >
          {cardContent}
        </button>
      ) : (
        cardContent
      )}
    </li>
  );
};

export default IdentityCard;
