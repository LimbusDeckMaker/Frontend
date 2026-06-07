import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import IdentityCard from "./IdentityCard";
import SortIdentityCard from "@/components/deck/SortIdentityCard";
import sinnersData from "@/constants/sinners.json"; // Import sinners data

interface MyIdentityCardProps {
  identities: Identity[];
  title: string;
  color: string;
  isLargeView?: boolean;
  groupingType: "keyword" | "sinner"; // Add new prop
  sinnerImagePosition?: "top-right" | "bottom-right" | "none";
  captureMode?: boolean;
}

const MyIdentityCard = ({
  identities,
  title,
  isLargeView,
  groupingType,
  sinnerImagePosition,
  captureMode,
}: MyIdentityCardProps) => {
  let imageSrc = "";
  if (groupingType === "keyword" && title !== "기타") {
    imageSrc = `/assets/keyword/${title}.webp`;
  } else if (groupingType === "sinner") {
    const sinnerIdx = sinnersData.findIndex((s) => s.name === title) + 1;
    if (sinnerIdx > 0) {
      imageSrc = `/assets/profile/logo/${sinnerIdx}.webp`;
    }
  }

  return (
    <div className="my-2 rounded-md overflow-hidden bg-primary-500">
      <span className="flex px-2 items-center justify-between p-2">
        <div className="flex gap-2">
          {imageSrc && (
            <Image
              src={imageSrc}
              alt={title}
              className="block w-6 h-6"
              width={24}
              height={24}
              quality={1}
              loading="lazy"
            />
          )}
          <h3 className="text-primary-100">{title}</h3>
        </div>
      </span>
      <div className="h-[2px] mx-3 bg-primary-450"></div>
      <ul
        className={
          captureMode
            ? "p-3 flex gap-4 flex-wrap justify-start"
            : "p-3 flex gap-4 flex-wrap justify-center md:justify-start"
        }
      >
        {identities.map((identity) =>
          isLargeView ? (
            <SortIdentityCard key={identity.id} identity={identity} />
          ) : (
            <IdentityCard
              key={identity.id}
              identity={identity}
              groupingType={groupingType}
              sinnerImagePosition={sinnerImagePosition}
              captureMode={captureMode}
            />
          )
        )}
      </ul>
    </div>
  );
};

export default MyIdentityCard;
