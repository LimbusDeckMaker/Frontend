import { Button } from "@material-tailwind/react";
import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import sinnersData from "@/constants/sinners.json";
import {
  FaCheckCircle,
  FaRegCircle,
  FaCaretUp,
  FaCaretDown,
} from "react-icons/fa";
import IdentityCard from "./IdentityCard";
import { useState } from "react";

interface SinnerTypeSectionProps {
  sinnerType: string;
  identities: Identity[];
  myList: number[];
  onSelect: (identity: Identity) => void;
  onSinnerAll: (sinner: string) => void;
}

const SinnerTypeSection = ({
  sinnerType,
  identities,
  myList,
  onSelect,
  onSinnerAll,
}: SinnerTypeSectionProps) => {
  const [isFolded, setIsFolded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const sinnerIdx = sinnersData.findIndex((s) => s.name === sinnerType) + 1;
  const hasLogo = sinnerIdx > 0 && !imgError;
  const sinnerIdentities = identities.filter(
    (identity) => identity.character === sinnerType
  );
  const sinnerIdentityIds = sinnerIdentities.map((identity) => identity.id);
  const isAllSelected =
    sinnerIdentityIds.length > 0 &&
    sinnerIdentityIds.every((id) => myList.includes(id));

  const toggleFold = () => {
    setIsFolded(!isFolded);
  };

  return (
    <div className="my-2 rounded-md overflow-hidden">
      <span className="flex px-2 items-center justify-between bg-primary-400">
        <div className="flex gap-2 items-center">
          {hasLogo ? (
            <Image
              src={`/assets/profile/logo/${sinnerIdx}.webp`}
              alt={sinnerType}
              className="block w-6 h-6 rounded-full"
              width={64}
              height={64}
              quality={10}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-primary-100 text-[10px] whitespace-nowrap">
              이미지 준비중
            </span>
          )}
          <h3 className="text-primary-100">{sinnerType}</h3>
        </div>

        <div className="flex">
          <Button
            className="flex gap-2 items-center bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white  rounded"
            placeholder={undefined}
            onClick={toggleFold}
          >
            <span className="pt-1 whitespace-nowrap text-primary-100">
              {isFolded ? "펼치기" : "접기"}
            </span>
            {isFolded ? (
              <FaCaretDown className="text-primary-100" />
            ) : (
              <FaCaretUp className="text-primary-100" />
            )}
          </Button>
          <Button
            className="min-w-[80px] flex gap-2 items-center bg-primary-400 px-2 md:px-4 py-0 md:py-1 font-sansLight text-sm md:text-base text-white  rounded"
            placeholder={undefined}
            onClick={() => onSinnerAll(sinnerType)}
          >
            <span className="pt-1 whitespace-nowrap text-primary-100">
              일괄 선택
            </span>
            {isAllSelected ? (
              <FaCheckCircle className="text-primary-100" />
            ) : (
              <FaRegCircle className="text-primary-100" />
            )}
          </Button>
        </div>
      </span>

      {!isFolded && (
        <>
          <ul className="flex gap-2 flex-wrap items-end bg-primary-500 p-3">
            {identities
              .filter((identity) => identity.character === sinnerType)
              .map((identity) => (
                <IdentityCard
                  key={identity.id}
                  identity={identity}
                  isSelected={myList.includes(identity.id)}
                  onSelect={onSelect}
                />
              ))}
          </ul>
        </>
      )}

      {isFolded && <div className="h-4 bg-primary-500"></div>}
    </div>
  );
};

export default SinnerTypeSection;
