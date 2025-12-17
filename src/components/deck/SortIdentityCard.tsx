import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";

interface SortIdentityCardProps {
  identity: Identity;
}

const SortIdentityCard = ({ identity }: SortIdentityCardProps) => {
  const sinnerIdx =
    sinnersData.findIndex((s) => s.name === identity.character) + 1;

  return (
    <li className="h-[36px] inline-flex max-w-[200px] bg-primary-400 rounded-xl items-center relative overflow-visible">
      <div className="absolute left-0 top-0 bottom-0 w-[40px] rounded-l-xl overflow-hidden">
        <div className="relative w-full h-full">
          <Image
            src={identity.beforeImage.trimEnd()}
            alt={identity.name}
            className="object-cover"
            fill
            sizes="40px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary-500" />
        </div>
      </div>

      <div className="flex-1 flex justify-center items-center pl-[50px] pr-[22px] py-[2px] min-w-0">
        <span className="text-primary-100 font-sans text-xs break-keep text-center z-10 whitespace-normal break-words leading-tight line-clamp-2">
          {identity.name}
        </span>
      </div>

      {sinnerIdx > 0 && (
        <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-primary-400 border border-primary-300 overflow-hidden">
          <div className="relative h-full w-full">
            <Image
              src={`/assets/profile/logo/${sinnerIdx}.webp`}
              alt={identity.character}
              className="object-contain"
              fill
              sizes="20px"
            />
          </div>
        </div>
      )}
    </li>
  );
};

export default SortIdentityCard;
