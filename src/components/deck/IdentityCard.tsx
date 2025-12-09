import Image from "next/image";
import { Identity } from "@/interfaces/identity";

interface IdentityCardProps {
  identity: Identity;
  isSelected: boolean;
  handleSelect: (identity: Identity) => void;
}

const IdentityCard = ({ identity, isSelected, handleSelect }: IdentityCardProps) => {
  return (
    <li key={identity.id}>
      <button
        className={`w-28 ${isSelected ? "" : "opacity-50"}`}
        onClick={() => handleSelect(identity)}
      >
        <div
          className={`w-28 h-20 rounded-full overflow-hidden ${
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
        <span
          className={`text-sm tracking-tight break-keep ${
            isSelected ? "text-primary-100" : "text-gray-500"
          }`}
        >
          {identity.name}
        </span>
      </button>
    </li>
  );
};

export default IdentityCard;
