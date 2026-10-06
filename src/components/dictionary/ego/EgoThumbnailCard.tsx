import Link from "next/link";
import Image from "next/image";
import { SkeletonImage } from "@/ui/SkeletonImage";

interface EgoThumbnailCardProps {
  id: number;
  grade: number;
  name: string;
  character: string;
  imageZoomIn: string;
  imageZoomOut: string;
}

const EgoThumbnailCard = ({
  id,
  grade,
  name,
  character,
  imageZoomIn,
  imageZoomOut,
}: EgoThumbnailCardProps) => {
  const calculateTextSize = (text: string): string => {
    return text.length > 10
      ? "text-[0.46rem] sm:text-[0.65rem] leading-[1.05] sm:leading-[1.1]"
      : "text-[0.5rem] sm:text-[0.8rem]";
  };

  const hasImages = imageZoomIn && imageZoomOut;

  return (
    <Link href={`ego/${id}`}>
      <div className=" bg-primary-500 rounded-lg p-[10px] hover:scale-105 relative h-fit">
        <div className="flex justify-between items-center">
          <div className="w-14 md:w-20 lg:w-16 xl:w-20 mx-auto">
            <Image
              src={`/assets/common/${grade}.webp`}
              className="h-4 md:h-6 lg:h-4 xl:h-6 w-auto"
              width={40}
              height={40}
              alt="ego grade"
              loading="lazy"
              style={{ width: "auto" }}
            />
          </div>
          <div
            className={`flex flex-col gap-0 justify-center text-center items-center w-full h-6 sm:h-10 ${calculateTextSize(
              name
            )}`}
          >
            <span>{name}</span>
            <span>{character}</span>
          </div>
        </div>
        <div className="flex justify-center w-full">
          {hasImages ? (
            <>
              <SkeletonImage
                src={imageZoomOut}
                alt="imageZoomOut"
                wrapperClassName="aspect-square w-1/2 -mr-5 z-10 overflow-hidden rounded-full"
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 15vw, 25vw"
                quality={10}
                loading="lazy"
              />
              <SkeletonImage
                src={imageZoomIn}
                alt="imageZoomIn"
                wrapperClassName="aspect-square w-1/2 z-20 overflow-hidden rounded-full"
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 15vw, 25vw"
                quality={10}
                loading="lazy"
              />
            </>
          ) : (
            <div className="py-6 text-center text-sm">이미지 준비중</div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default EgoThumbnailCard;
