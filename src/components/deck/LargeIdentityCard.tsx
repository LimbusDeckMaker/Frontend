import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";

interface LargeIdentityCardProps {
  identity: Identity;
}

const LargeIdentityCard = ({ identity }: LargeIdentityCardProps) => {
  const sinnerIdx =
    sinnersData.findIndex((s) => s.name === identity.character) + 1;

  return (
    <li className="w-[120px] h-[30px] bg-primary-500 rounded-md flex items-center relative overflow-hidden">
      {/* Left part with character image */}
      <div className="absolute left-0 top-0 bottom-0 w-[30px]">
        <div className="relative w-full h-full">
          <Image
            src={identity.beforeImage.trimEnd()}
            alt={identity.name}
            className="object-cover"
            fill
            sizes="30px"
          />
          {/* This adds a gradient to fade the image into the background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary-500"></div>
        </div>
      </div>

      {/* Middle: Name */}
      <div className="flex-grow flex justify-center items-center pl-2">
        <span className="text-primary-100 font-sans text-xs break-keep text-center z-10">
          {identity.name}
        </span>
      </div>

      {/* Right: Sinner Logo */}
      <div className="absolute top-0 right-0 h-4 w-4">
        {sinnerIdx > 0 && (
          <Image
            src={`/assets/profile/logo/${sinnerIdx}.webp`}
            alt={identity.character}
            className="object-contain"
            fill
            sizes="16px"
          />
        )}
      </div>
    </li>
  );
};

export default LargeIdentityCard;
