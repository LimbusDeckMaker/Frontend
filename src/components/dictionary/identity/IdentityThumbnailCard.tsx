import Link from "next/link";
import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";

interface IdentityThumbnailCardProps {
  id: number;
  grade: number;
  name: string;
  character: string;
  imageBefore: string;
  imageAfter: string;
  isSync: boolean;
}

const IdentityThumbnailCard = ({
  id,
  grade,
  name,
  character,
  imageBefore,
  imageAfter,
  isSync,
}: IdentityThumbnailCardProps) => {
  const calculateTextSize = (text: string): string => {
    if (text.length > 14) {
      return "text-[0.46rem] sm:text-[0.65rem] leading-[1.05] sm:leading-[1.1]";
    } else if (text.length > 7) {
      return "text-[0.48rem] sm:text-[0.72rem] leading-[1.09] sm:leading-[1.16]";
    } else {
      return "";
    }
  };

  const hasImages = imageBefore || imageAfter;

  return (
    <Link href={`/identity/${id}`}>
      <div className=" bg-primary-500 rounded-lg p-[10px] hover:scale-105">
        <div className="flex justify-between items-center">
          <div>
            <Image
              key={grade}
              src={`/assets/common/${grade}.webp`}
              alt={`grade-${grade}`}
              width={40}
              height={28}
              style={{ width: 40, height: 28 }}
              className="object-contain h-full w-full"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col gap-0 justify-center text-center items-center w-full h-6 sm:h-10 text-[0.5rem] sm:text-[0.8rem] leading-[1.1] sm:leading-[1.2]">
            <span className={`${calculateTextSize(name)}`}>{name}</span>
            <span className="">{character}</span>
          </div>
        </div>
        {hasImages ? (
          <SkeletonImage
            src={isSync && imageAfter ? imageAfter : imageBefore}
            alt={isSync ? "afterImage" : "beforeImage"}
            wrapperClassName="aspect-video w-full overflow-hidden rounded-lg"
            className="object-cover"
            fill
            sizes="(min-width: 1024px) 33vw, 50vw"
            loading="lazy"
            quality={10}
          />
        ) : (
          <div className="py-6 text-center text-sm">이미지 준비중</div>
        )}
      </div>
    </Link>
  );
};

export default IdentityThumbnailCard;
