import React from "react";
import HotfixNotice from "@/components/main/HotfixNotice";
import MainCarousel from "@/components/main/MainCarousel";
import MenuCard from "@/components/main/MenuCard";
import Notice from "@/components/main/Notice";
import SiteButton from "@/components/main/SiteButton";
import Donation from "@/components/main/Donation";
import { FaSquareXTwitter, FaSquareYoutube } from "react-icons/fa6";
import Image from "next/image";
// import Skeleton from "@/components/main/Skeleton";
import { lazy } from "react";
// import Link from "next/link";

const YoutubePlay = lazy(() => import("@/components/main/YoutubePlay"));
//const NewsCard = lazy(() => import("@/components/main/NewsCard"));

const isHotfix = false; // 핫픽스 여부를 나타내는 변수 (true로 설정하면 핫픽스 공지 표시)

export default function Home() {
  if (isHotfix) {
    return (
      <div className="bg-primary-500">
        <HotfixNotice />;
      </div>
    );
  } else {
    return (
      <div className="py-1 md:py-10 flex flex-col gap-3">
        <div className="w-full mx-auto overflow-hidden rounded-md">
          <MainCarousel />
        </div>
        {/* 메뉴 카드 */}
        <div className="my-6 grid grid-cols-2 h-28 sm:flex sm:justify-between w-full sm:h-14 md:h-14 lg:h-20 gap-2 md:gap-4">
          {menu.map((menu, index) => {
            const isNew = menu.isNew;
            return isNew && <MenuCard menu={menu} key={index} />;
          })}
        </div>
        {/* 공지사항 */}
        <div className="w-full mx-auto flex flex-col sm:flex-row gap-3 mb-8">
          <div className="w-full sm:w-1/2">
            <Notice />
          </div>
          <div className="w-full sm:w-1/2">
            <MenuCard menu={menu[6]} />
          </div>
        </div>
        <div className="relative p-8 pt-16 mb-8 flex overflow-hidden flex-col sm:flex-row gap-3 bg-[#E5AB48] rounded-md">
          {/* 빵 데코레이션 3 줄 */}
          <div className="absolute -top-4 sm:-top-2 left-0 w-2/5 md:h-16 h-12 opacity-50 rounded-2xl bg-primary-100 z-10 -rotate-[30deg]"></div>
          <div className="absolute -top-4 sm:-top-2 left-1/3 w-2/5 md:h-16 h-12 opacity-50 rounded-2xl bg-primary-100 z-10 -rotate-[30deg]"></div>
          <div className="absolute -top-4 sm:-top-2 left-2/3 w-2/5 md:h-16 h-12 opacity-50 rounded-2xl bg-primary-100 z-10 -rotate-[30deg]"></div>
          <h3 className="absolute whitespace-nowrap z-20 top-4 left-1/2 -translate-x-1/2 text-lg md:text-xl font-semibold text-primary-300">
            단빵숲 도와주기
          </h3>
          <div className="flex-1  z-20">
            <Donation type="Bread" />
          </div>
          <div className="flex-1 z-20">
            <Donation type="Toss" />
          </div>
        </div>

        <div className="flex flex-col-reverse md:flex-row justify-between gap-3 md:gap-10">
          {/* YoutubePlay가 화면의 60%를 차지하게 설정 */}
          <div className="w-full p-8 bg-primary-300 rounded-md">
            <YoutubePlay />
          </div>
          {/* NewsCard가 나머지 40%를 차지하게 설정 */}
        </div>
        <div className="flex gap-6 mx-auto">
          <SiteButton
            name={"공식 홈페이지"}
            link={"https://limbuscompany.kr"}
            icon={
              <Image
                src="https://encrypted-tbn0.gstatic.com/favicon-tbn?q=tbn:ANd9GcShROIHRbR4rWXlRoqw87jfeT3592yG1IN18E6titTVZNKsz9YNygkYhSM9e5Ts1xgDedkpjShwJIMaqDHd1mMn0GObkYg0hVPXAeMOndnEhZI1PpqaqKbEVQ"
                alt="LCB favicon"
                width={23}
                height={23}
              />
            }
          />
          <SiteButton
            name={"@LimbusCompany_B"}
            link={"https://twitter.com/LimbusCompany_B"}
            icon={<FaSquareXTwitter size={25} className="text-primary-500" />}
          />
          <SiteButton
            name={"ProjectMoon 유튜브"}
            link={"https://www.youtube.com/channel/UCpqyr6h4RCXCEswHlkSjykA"}
            icon={<FaSquareYoutube size={25} className="text-primary-500" />}
          />
        </div>
      </div>
    );
  }
}

const menu = [
  {
    name: "인격 도감",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/돈키호테/Identity/LCB 수감자/10301_normal.webp",
    link: "/identity",
    isNew: true,
  },
  {
    name: "에고 도감",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/오티스/EGO/마탄/21108_cg.webp",
    link: "/ego",
    isNew: true,
  },
  {
    name: "내 인격 분류",
    link: "/deck",
    isNew: true,
  },
  {
    name: "빵칭코",
    isNew: true,
    link: "/extraction",
  },
  {
    name: "리세마라 티어표",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/로쟈/Identity/남부 리우 협회 4과 부장/10908_normal.webp",
    link: "/tier",
  },
  {
    name: "키워드별 인격 분류표",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/이스마엘/Identity/흑운회 부조장/10811_gaksung.webp",
    link: "/keyword",
  },
  {
    name: "림북스 바로가기",
    subTitle: "인게임에서의 감동을 다시 한 번",
    image:
      "https://image.baslimbus.info/Heathcliff/Identities/The_Middle_Big_Brother/10715_gacksung.webp",
    link: "https://noita0130.github.io/LimBooks/",
    isLimBooks: true,
  },
];
