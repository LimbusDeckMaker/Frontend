import Link from "next/link";
import Image from "next/image";

interface BannerProps {
  imageUrl: string;
  spanText: string;
  headingText: string;
  linkPath: string;
  linkText: string;
}

const Banner = ({
  imageUrl,
  spanText,
  headingText,
  linkPath,
  linkText,
}: BannerProps) => {
  return (
    <div className="relative h-36 md:h-72 lg:h-96 w-full font-sans md:font-sansBold">
      {/* 배경 이미지 대체 */}
      <div className="absolute inset-0 -z-10">
        <Image
          src={imageUrl}
          alt="Banner background"
          fill
          className="object-cover"
          quality={50}
          loading="lazy"
        />
      </div>
      {/* 오버레이 */}
      <div className="absolute inset-0 bg-black bg-opacity-50 pl-12 pr-12 md:pl-24 md:pr-24">
        <div className="z-10 flex items-center justify-start h-full pl-10 pr-10">
          <div className="text-white">
            <span className="text-[0.5rem] font-sans font-medium md:text-sm leading-none">{spanText}</span>
            <h1 className="text-md md:text-3xl font-bold mb-3 md:mb-8 leading-none max-h-8 md:max-h-32 overflow-hidden">
              {headingText}
            </h1>
            <div className="text-right">
              <Link
                href={linkPath}
                className="px-2 bg-white bg-opacity-50 md:px-4 pt-1 md:pt-3 pb-1 md:pb-2 border border-white text-[0.5rem] md:text-sm font-sans rounded-lg hover:bg-white hover:text-primary-300 transition-all duration-200 text-white whitespace-nowrap"
              >
                {linkText}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
