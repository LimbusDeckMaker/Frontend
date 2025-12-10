import Image from "next/image";
import { Identity } from "@/interfaces/identity";

interface IdentityCardProps {
  identity: Identity;
  isSelected: boolean;
  handleSelect: (identity: Identity) => void;
}

const IdentityCard = ({
  identity,
  isSelected,
  handleSelect,
}: IdentityCardProps) => {
  return (
    <li className="w-[130px] h-[90px]">
      <button
        className={`w-full h-full rounded-xl overflow-hidden flex flex-col ${
          isSelected ? "" : "opacity-50"
        }`}
        onClick={() => handleSelect(identity)}
      >
        <div
          className={`w-full flex-1 min-h-0 overflow-hidden ${
            isSelected ? "" : "grayscale"
          }`}
        >
          <Image
            src={identity.beforeImage.trimEnd()}
            alt={identity.name}
            className="object-contain w-full h-full scale-150"
            width={1024}
            height={1024}
          />
        </div>

        {/* 이름 영역: 내용만큼만 높이 증가 (위로 늘어남) */}
        <div className="bg-primary-400 px-[1px] py-[2px] mt-[1px] flex-none ">
          <span
            className={`block text-sm leading-tight tracking-tight break-keep text-center font-sans ${
              isSelected ? "text-primary-100" : "text-primary-200"
            }`}
          >
            {identity.name}
          </span>
        </div>
      </button>
    </li>
  );
};

export default IdentityCard;
