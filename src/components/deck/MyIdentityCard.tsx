import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import IdentityCard from "./IdentityCard";
import LargeIdentityCard from "./LargeIdentityCard"; // Import new component

interface MyIdentityCardProps {
  identities: Identity[];
  title: string;
  color: string;
  isLargeView?: boolean; // Add new prop
}

const MyIdentityCard = ({
  identities,
  title,
  isLargeView,
}: MyIdentityCardProps) => {
  return (
    <div className="my-2 rounded-md overflow-hidden bg-primary-500">
      <span className="flex px-2 items-center justify-between p-2">
        <div className="flex gap-2">
          {title !== "기타" && (
            <Image
              src={`/assets/keyword/${title}.webp`}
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
      <ul className="p-3 flex gap-2 flex-wrap">
        {identities.map((identity) =>
          isLargeView ? (
            <LargeIdentityCard key={identity.id} identity={identity} />
          ) : (
            <IdentityCard key={identity.id} identity={identity} />
          )
        )}
      </ul>
    </div>
  );
};

export default MyIdentityCard;
