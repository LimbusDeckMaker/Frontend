import HotfixNotice from "@/components/main/notice/HotfixNotice";
import MainStickyScroll from "@/components/main/banner/MainStickyScroll";
import BannerSection from "@/components/main/banner/BannerSection";
import BannerScrollHint from "@/components/main/banner/BannerScrollHint";
import MainSubNav from "@/components/main/banner/MainSubNav";
import ShapeDonationSection from "@/components/main/donation/ShapeDonationSection";
import NoticeSection from "@/components/main/notice/NoticeSection";
import ReviewSection from "@/components/main/review/ReviewSection";
import SiteButton from "@/components/main/site-link/SiteButton";
import Donation from "@/components/main/donation/Donation";
import { FaSquareXTwitter, FaSquareYoutube } from "react-icons/fa6";
import Image from "next/image";
// import Skeleton from "@/components/main/notice/Skeleton";
// import Link from "next/link";

//const NewsCard = lazy(() => import("@/components/main/notice/NewsCard"));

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
      // 배너를 header에 붙임: 위 패딩 없음 + -mt-4로 Layout 상단 패딩(py-4) 상쇄. 아래 여백은 MainStickyScroll 콘텐츠 영역이 가짐
      // data-main-page: globals.css에서 메인 페이지 body 배경(primary-500) 적용 기준
      <div data-main-page className="-mt-4 flex flex-col gap-3">
        {/* md 이상 — 스크롤해도 화면에 고정되는 우측 메뉴(배너 hero는 스크롤하면 콘텐츠에 덮이므로 밖에서 렌더). 모바일은 아래 inline */}
        <MainSubNav />

        {/* 첫 화면(배너)은 sticky, 이후 섹션은 primary-500 배경으로 스크롤되며 배너를 덮음 */}
        <MainStickyScroll hero={<BannerSection />}>
          {/* md 이상 — 배너 하단 둥근 캡(스크롤 영역 안내) */}
          <BannerScrollHint />
          {/* 모바일 전용 — md 이상은 위의 고정 플로팅 메뉴 */}
          <MainSubNav variant="inline" />
          <ReviewSection />
          <ShapeDonationSection />
          <NoticeSection />
        </MainStickyScroll>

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
