import Image from "next/image";
import IdentityDetail from "./IdentityDetail";

interface IdentityInfoBoxProps {
  character: string;
  name: string;
  affiliation: string;
  afterProfileImage: string;
  grade: number;
  season: number;
  releaseDate: string;
  obtainingMethod: string;
  resistance: string[];
  status: {
    life: string;
    speed: string;
    defend: string;
  };
}

// TODO: 이미지 경로 변경된 점 있어서 머지 후 수정 필요
const gradeImg = [
  "/assets/common/1.webp",
  "/assets/common/2.webp",
  "/assets/common/3.webp",
];

const IdentityInfoBox = ({
  character,
  name,
  afterProfileImage,
  affiliation,
  grade,
  // season,  // TODO: 시즌 정보는 피그마에 없어져서 삭제
  releaseDate,
  obtainingMethod,
  resistance,
  status,
}: IdentityInfoBoxProps) => {
  const statusArray = [status.life, status.speed, status.defend];



  return (
    <div className="bg-primary-500 text-white w-full rounded-md">
      <div className="w-full h-auto px-1 lg:px-0 gap-2 flex flex-col items-center relative">
        {/* tailwind에 퍼c센티지는 없어서 일단 유지 */}
        <div className="w-full flex flex-row items-start lg:items-stretch justify-start gap-4 lg:gap-0 p-3 lg:p-0">
          <div className="w-2/5 lg:w-[70%] flex flex-col">
            <Image
              src={afterProfileImage}
              alt="profile"
              className="w-full h-auto rounded-tl-md max-h-40 lg:max-h-96 object-cover"
              width={1024}
              height={1024}
              quality={1}
              loading="lazy"
              placeholder="blur"
              blurDataURL="/images/placeholder.jpg"
              sizes="(max-width: 768px) 100vw, 512px"
            />
            <div className="w-full flex items-center justify-center text-center h-4 font-sans text-[8px] rounded-b-[5px] text-white bg-primary-300 lg:hidden">크게보기</div>
          </div>
          <div className="flex flex-col gap-[6px] lg:gap-2 lg:pl-5 lg:pr-5 lg:pt-8 lg:pb-8">
            <Image
              src={gradeImg[grade - 1]}
              alt="grade"
              className="w-9 h-5 md:w-14 md:h-8"
              width={1024}
              height={1024}
              quality={10}
              loading="lazy"
            />

            <p className="w-full text-start break-words text-xl md:text-2xl font-bold font-sans lg:font-sansBold text-primary-100 mt-1">
              {name}
            </p>
            <p className="text-xl md:text-2xl font-bold font-sans lg:font-sansBold text-primary-100">
              {character}
            </p>
            <div className="hidden lg:block mt-auto">
              <IdentityDetail statusArray={statusArray} resistance={resistance} obtainingMethod={obtainingMethod} affiliation={affiliation} releaseDate={releaseDate} />
            </div>
          </div>
        </div>
        {/* Button to trigger collapse on smaller screens */}
        {/* <div className="lg:hidden">
          <Button
            onClick={toggleOpen}
            className="text-white flex items-center bg-transparent border-none shadow-none focus:outline-none"
            placeholder={"button"}
          >
            상세정보
            {open ? <FaArrowUp /> : <FaArrowDown />}
          </Button>
        </div> */}
      </div>
      <div className="lg:hidden">
        <IdentityDetail statusArray={statusArray} resistance={resistance} obtainingMethod={obtainingMethod} affiliation={affiliation} releaseDate={releaseDate} />
      </div>
    </div>
  );
};

export default IdentityInfoBox;
