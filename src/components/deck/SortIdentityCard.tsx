import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";
import { toImageProxyUrl } from "@/utils/imageProxy";

interface SortIdentityCardProps {
  identity: Identity;
}

const SortIdentityCard = ({ identity }: SortIdentityCardProps) => {
  const sinnerIdx =
    sinnersData.findIndex((s) => s.name === identity.character) + 1;

  return (
    <li className="h-[36px] inline-flex max-w-[200px] bg-primary-400 rounded-xl items-center relative overflow-visible">
      <div className="absolute left-0 top-0 bottom-0 rounded-l-xl overflow-hidden">
        {identity.afterProfileImage && (
          <Image
            src={toImageProxyUrl(identity.afterProfileImage)}
            alt={identity.name}
            width={40}
            height={40}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        )}
      </div>

      <div className="flex-1 flex justify-center items-center pl-[50px] pr-[22px] py-[2px] min-w-0">
        <span className="text-primary-100 font-sans text-xs break-keep text-center z-10 whitespace-normal break-words leading-tight line-clamp-2">
          {identity.name}
        </span>
      </div>

      {sinnerIdx > 0 && (
        <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-[22px] w-[22px] rounded-full bg-primary-400 border border-primary-300 overflow-hidden">
          <div className="relative h-full w-full">
            <Image
              src={`/assets/profile/logo/${sinnerIdx}.webp`}
              alt={identity.character}
              className="object-contain"
              fill
              sizes="22px"
            />
          </div>
        </div>
      )}
    </li>
  );
};

export default SortIdentityCard;
