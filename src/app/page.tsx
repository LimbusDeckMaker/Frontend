import React from "react";
import HotfixNotice from "@/components/main/HotfixNotice";
import MainCarousel from "@/components/main/MainCarousel";
import MenuCard from "@/components/main/MenuCard";
import Notice from "@/components/main/Notice";
import SiteButton from "@/components/main/SiteButton";
import Donation from "@/components/main/Donation";
import DonationBanner from "@/components/main/DonationBanner";
import Shape from "@/components/main/Shape";
import { MAIN_MENU } from "@/constants/mainMenu";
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
      <div className="flex flex-col gap-3 py-1 md:py-10">
        <div className="mx-auto w-full overflow-hidden rounded-md">
          <MainCarousel />
        </div>
        {/* 공지사항 */}
        <div className="mx-auto mb-8 mt-6 flex w-full flex-col gap-3 sm:flex-row">
          <div className="w-full sm:w-1/2">
            <Notice />
          </div>
          <div className="w-full sm:w-1/2">
            <MenuCard menu={MAIN_MENU[6]} />
          </div>
        </div>

        {/* shape */}
        {/* Layout의 max-width·padding을 벗어나 뷰포트 전체 너비로 확장 */}
        <div className="relative left-1/2 w-screen -translate-x-[70%]">
          <div className="relative mx-auto w-1/2">
            <Shape className="h-auto w-full" />
            {/* 후원 — shape 가로선 끝(우측 100%, 세로 406.5/815)에 문구 줄 중앙을 맞춤 */}
            <DonationBanner className="absolute left-[102.2%] top-[49.88%] w-[140px] -translate-y-[12.9%] sm:w-[230px]" />
          </div>
        </div>

        <div className="mx-auto flex gap-6">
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
