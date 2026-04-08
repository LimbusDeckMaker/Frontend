import Link from "next/link";
import Image from "next/image";

interface BannerProps {
  imageUrl: string;
  spanText: string;
  headingText: string;
  realeasedText: string;
  linkPath: string;
  linkText: string;
}

const Banner = ({
  imageUrl,
  spanText,
  headingText,
  realeasedText,
  linkPath,
  linkText,
}: BannerProps) => {
  return (
    <div className="relative h-96 md:h-[434px] lg:h-96 w-full font-sans md:font-sansBold">
      {/* 배경 이미지 대체 */}
      <div
        className={`absolute inset-0 -z-10 ${!imageUrl ? "bg-primary-500" : ""}`}
      >
        {imageUrl && (
          <Image
            src={imageUrl}
            alt="Banner background"
            fill
            className="object-cover"
            quality={50}
            loading="lazy"
            sizes="100vw"
          />
        )}
      </div>
      {/* 오버레이 */}
      <div
        className={`absolute inset-0 ${imageUrl ? "bg-black bg-opacity-50" : ""}`}
      >
        <div className="z-10 flex items-start justify-start position-relative h-full pt-20 pl-10 pr-10 md:pl-24 md:pr-24">
          <div className="text-white w-full min-w-0 max-w-full">
            {/* 기존 spanTEXT 줄바꿈을 유동적으로 하기위해 아래처럼 split사용 pre 태그로 하려했으나 잘 안되네요;; */}
            {spanText && (
              <div className="text-sm mb-3 font-sans font-medium md:text-sm leading-snug">
                {spanText.split("\\n").map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            )}
            <h1 className="text-3xl md:text-3xl font-sansBold mb-3 md:mb-8 leading-tight line-clamp-2 whitespace-pre-line">
              {headingText}
            </h1>
            <div className="text-xl md:text-2xl font-sansBold font-medium mb-20 md:mb-8 leading-snug">
              {realeasedText}
            </div>
            {linkText && linkPath && (
              <div className="text-right">
                <Link
                  href={linkPath}
                  className="px-6 bg-white py-4 bg-opacity-15 md:px-4 md:pt-3 md:pb-2 border border-white text-[19px] md:text-sm font-sans rounded-xl hover:bg-white hover:text-primary-300 transition-all duration-200 text-white whitespace-nowrap"
                >
                  {linkText}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
