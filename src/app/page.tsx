import HotfixNotice from "@/components/main/HotfixNotice";
import BannerSection from "@/components/main/BannerSection";
import ShapeDonationSection from "@/components/main/ShapeDonationSection";
import NoticeSection from "@/components/main/NoticeSection";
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
      <div className="flex flex-col gap-3 py-1 md:py-10">
        <BannerSection />
        <ShapeDonationSection />
        <NoticeSection />

        {/* <div className="mx-auto flex gap-6">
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
        </div> */}
      </div>
    );
  }
}
