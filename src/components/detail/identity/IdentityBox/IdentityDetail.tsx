import Image from "next/image";

interface IdentityDetailProps {
    statusArray: string[];
    resistance: string[];
    obtainingMethod: string;
    affiliation: string;
    releaseDate: string;
}

const statusImg = [
    "/assets/status/health.webp",
    "/assets/status/speed.webp",
    "/assets/status/deffense.webp",
];
const resistanceImg = [
    "/assets/attackType/infoAttackType/slash_small.webp",
    "/assets/attackType/infoAttackType/pierce_small.webp",
    "/assets/attackType/infoAttackType/blunt_small.webp",
];

const IdentityDetail = ({ statusArray, resistance, obtainingMethod, affiliation, releaseDate }: IdentityDetailProps) => {
    return (
        <div className="flex flex-row-reverse lg:flex-col-reverse justify-start gap-4 items-stretch pl-3 pr-3 pb-4 font-sans text-2xs md:text-sm lg:p-0">
            <div className="flex-3/5 w-3/5 lg:w-full">
                {/* 체력 속도 방어력 */}
                <p className="flex">

                    {statusArray.map((item, index) => (
                        <span key={index} className="flex mr-2 items-center font-sans gap-1">
                            <Image
                                src={statusImg[index]}
                                alt="beforeImage"
                                className="w-[14px] h-[14px] mr-[0.1rem]"
                                width={1024}
                                height={1024}
                                quality={10}
                                loading="lazy"
                            />
                            {item}
                        </span>
                    ))}
                </p>

                {/* 내성 */}
                <p className="flex">
                    <span className="flex mr-2 items-center font-sans text-primary-100">내성 정보</span>
                    {resistance.map((type, index) => (
                        <span
                            key={index}
                            className={`flex mr-2 items-center ${type === "내성"
                                ? "text-gray-400"
                                : type === "취약"
                                    ? "text-red-500"
                                    : ""
                                }`}
                        >
                            <Image
                                src={resistanceImg[index]}
                                alt="beforeImage"
                                className="w-[14px] h-[14px] mr-[0.1rem]"
                                width={1024}
                                height={1024}
                                quality={1}
                                loading="lazy"
                            />
                            {type}
                        </span>
                    ))}
                </p>
                {/* 획득방법 */}
                <p className="text-start">{obtainingMethod}</p>
            </div>
            <div className="flex flex-col w-2/5 justify-end flex-2/5 lg:w-full">
                {/* 시즌 */}
                {/* <p className="text-2xs xl:text-xs">
            <span className="text-primary-100">시즌 </span>: {season}
          </p> */}
                {/* 소속 */}
                <p className="">
                    <span className="text-primary-100">소속 </span>: {affiliation}
                </p>
                {/* 출시시기 */}
                <p className="">
                    <span className="text-primary-100">출시시기 </span>: {releaseDate}
                </p>
            </div>
        </div>
    );
};

export default IdentityDetail;