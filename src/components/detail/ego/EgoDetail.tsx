import Image from "next/image";

const resourseImg = [
  "/assets/resource/Wrath.webp",
  "/assets/resource/Lust.webp",
  "/assets/resource/Sloth.webp",
  "/assets/resource/Gluttony.webp",
  "/assets/resource/Gloom.webp",
  "/assets/resource/Pride.webp",
  "/assets/resource/Envy.webp",
];

interface EgoDetailProps {
  resistance: string[];
  cost: number[];
  season: number;
  releaseDate: string;
  obtainingMethod: string;
}

const EgoDetail = ({
  resistance,
  cost,
  season,
  releaseDate,
  obtainingMethod,
}: EgoDetailProps) => {
  return (
    <div className="flex flex-row-reverse lg:flex-col-reverse justify-start gap-4 items-stretch pl-3 pr-3 pb-4 font-sans text-2xs md:text-sm lg:p-0">
      <div className="flex-3/5 w-3/5 lg:w-full">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-sans text-primary-100 shrink-0">내성</span>
          {Array.isArray(resistance) &&
            resistance.map((type, index) => (
              <span
                key={index}
                className={`flex items-center gap-0.5 ${
                  type === "내성"
                    ? "text-gray-400"
                    : type === "취약"
                      ? "text-red-500"
                      : type === "견딤"
                        ? "text-gray-600"
                        : ""
                }`}
              >
                <Image
                  src={resourseImg[index] ?? resourseImg[0]}
                  alt=""
                  className="size-3.5"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                />
                {type}
              </span>
            ))}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-sans text-primary-100 shrink-0">코스트</span>
          {Array.isArray(cost) &&
            cost.map((c, index) => (
              <span
                key={index}
                className={`flex items-center gap-0.5 ${c === 0 ? "text-gray-600" : ""}`}
              >
                <Image
                  src={resourseImg[index] ?? resourseImg[0]}
                  alt=""
                  className="size-3.5"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                />
                {c}
              </span>
            ))}
        </p>
        <p className="mt-2 text-start">{obtainingMethod}</p>
      </div>
      <div className="flex flex-col w-2/5 justify-end flex-2/5 lg:w-full">
        <p className="">
          <span className="text-primary-100">시즌 </span>: {season}
        </p>
        <p className="">
          <span className="text-primary-100">출시시기 </span>: {releaseDate}
        </p>
      </div>
    </div>
  );
};

export default EgoDetail;
