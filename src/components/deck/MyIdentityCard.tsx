import Image from "next/image";
import { Identity } from "@/interfaces/identity";
import IdentityCard from "./IdentityCard";

interface MyIdentityCardProps {
  identities: Identity[];
  title: string;
  color: string;
}

const MyIdentityCard = ({ identities, title }: MyIdentityCardProps) => {
  return (
    <div className="my-2 rounded-md overflow-hidden bg-primary-500">
      <span className="flex px-2 items-center justify-between  p-2">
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
      <ul className="flex gap-2 flex-wrap  p-3">
        {identities.map((identity) => (
          <IdentityCard key={identity.id} identity={identity} />
        ))}
      </ul>
    </div>
  );
};

export default MyIdentityCard;
