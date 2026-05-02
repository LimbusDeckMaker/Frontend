import Image from "next/image";
import { cn } from "@/lib/utils";

interface IdentityDetailProps {
    statusArray: string[];
    resistance: string[];
    obtainingMethod: string;
    affiliation: string;
    releaseDate: string;
    /** lg 미만에서 소속·출시시기는 인포 상단 열로 옮길 때 상세 블록에서는 숨김 */
    omitAffiliationRelease?: boolean;
    /** 인포 오른쪽 열 안에 넣을 때 — 소속·출시시기와 같은 시작선·너비 */
    embeddedInInfoColumn?: boolean;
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

const IdentityDetail = ({ statusArray, resistance, obtainingMethod, affiliation, releaseDate, omitAffiliationRelease = false, embeddedInInfoColumn = false }: IdentityDetailProps) => {
    return (
        <div className={cn(
            "flex items-stretch justify-start gap-4 font-sans text-2xs md:text-sm lg:p-0",
            embeddedInInfoColumn ? "min-w-0 w-full pb-0 pl-0 pr-0 pt-0" : "pb-0 pl-3 pr-3",
            omitAffiliationRelease ? "flex-col" : "flex-row-reverse lg:flex-col-reverse"
        )}>
            <div className={`lg:w-full ${omitAffiliationRelease ? "w-full" : "flex-3/5 w-3/5"}`}>
                {/* 체력 속도 방어력 */}
                <p className="flex">

                    {statusArray.map((item, index) => (
                        <span key={index} className="flex mr-2 items-center font-sans gap-1">
                            <Image
                                src={statusImg[index]}
                                alt="beforeImage"
                                className="size-3.5 mr-0.5"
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
                                className="size-3.5 mr-0.5"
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
            {!omitAffiliationRelease ? (
                <div className="flex flex-col w-2/5 justify-end flex-2/5 lg:w-full">
                    <p className="">
                        <span className="text-primary-100">소속 </span>: {affiliation}
                    </p>
                    <p className="">
                        <span className="text-primary-100">출시시기 </span>: {releaseDate}
                    </p>
                </div>
            ) : null}
        </div>
    );
};

export default IdentityDetail;