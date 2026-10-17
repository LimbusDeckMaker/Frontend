import React from "react";
import HotfixNotice from "@/components/main/HotfixNotice";
import MainCarousel from "@/components/main/MainCarousel";
import Notice from "@/components/main/Notice";
import SiteButton from "@/components/main/SiteButton";
import Donation from "@/components/main/Donation";
import DonationBanner from "@/components/main/DonationBanner";
import Shape from "@/components/main/Shape";
import { FaSquareXTwitter, FaSquareYoutube } from "react-icons/fa6";
import Image from "next/image";
// import Skeleton from "@/components/main/Skeleton";
import { lazy } from "react";
// import Link from "next/link";

const YoutubePlay = lazy(() => import("@/components/main/YoutubePlay"));
//const NewsCard = lazy(() => import("@/components/main/NewsCard"));

const isHotfix = false; // 핫픽스 여부를 나타내는 변수 (true로 설정하면 핫픽스 공지 표시)

/*
 * 메인 요소별 크기 배율 — 1 = 원래 크기, 0.5 = 1/2.
 * md 이상에만 적용. 모바일은 배너·공지 전체 폭, shape·후원은 화면 폭에 맞춤.
 * 각 컴포넌트의 최소 크기(배너 --u 0.45px, 공지 0.4px, 후원 120px)에 걸리면 배율보다 커질 수 있음.
 */
/** 배너(MainCarousel) — 콘텐츠 폭 기준 */
const BANNER_SCALE = 1;
/** shape — 시안(1920px) 기준. 공지 시작 위치도 따라감 */
const SHAPE_SCALE = 0.75;
/** 후원 — 시안(1920px) 기준. 문구 줄은 항상 shape 가로선 높이에 맞춤 */
const DONATION_SCALE = 0.75;
/** 공지 — 콘텐츠 폭 기준 */
const NOTICE_SCALE = 0.85;

/** CSS 변수로 Tailwind 클래스에 배율 전달 (CSSProperties는 커스텀 속성 타입이 없어 단언) */
const SCALE_STYLE = {
  "--banner-scale": BANNER_SCALE,
  "--shape-scale": SHAPE_SCALE,
  "--donation-scale": DONATION_SCALE,
  "--notice-scale": NOTICE_SCALE,
} as React.CSSProperties;

export default function Home() {
  if (isHotfix) {
    return (
      <div className="bg-primary-500">
        <HotfixNotice />;
      </div>
    );
  } else {
    return (
      <div className="flex flex-col gap-3 py-1 md:py-10" style={SCALE_STYLE}>
        {/* 배너 — md 이상에서 콘텐츠 폭 × BANNER_SCALE */}
        <div className="mx-auto w-full overflow-hidden rounded-md md:w-[calc(var(--banner-scale)*100%)]">
          <MainCarousel />
        </div>
        {/* shape + 후원 — 시안(1920px) 좌표 기준. --u(shape) / --ud(후원) = 뷰포트 폭 / 1920 × 각 배율. 모바일은 묶음이 화면 폭에 가깝게 / 1800 */}
        {/* 묶음 폭 = 가로선 끝까지 shape 1257 + 간격 27.5 (=1284.5, shape 배율) + 후원 460 (후원 배율). left-1/2 기준 가운데 정렬(콘텐츠 폭보다 넓어질 수 있음) */}
        {/* 높이 755 = 공지 시작점(shape 하단과 60 겹침). -mb-3: 부모 gap-3 상쇄 */}
        <div className="pointer-events-none relative left-1/2 -mb-3 h-[calc(var(--u)*755)] w-[calc(var(--u)*1284.5+var(--ud)*460)] -translate-x-1/2 [--u:calc(100vw/1800)] [--ud:calc(100vw/1800)] md:[--u:calc(100vw/1920*var(--shape-scale))] md:[--ud:calc(100vw/1920*var(--donation-scale))]">
          <Shape className="absolute left-0 top-0 h-auto w-[calc(var(--u)*1257)]" />
          {/* 후원 — 묶음 오른쪽 끝에 고정(최소 폭이 커져도 화면 밖으로 안 나감). 문구 줄 중앙(박스 높이의 13.2%)을 shape 가로선(y 406.5)에 맞춤. 모바일 가독성 위해 최소 120px — 이때 shape 가로선 끝과 겹치므로 페이지 배경색으로 가림 */}
          <DonationBanner className="pointer-events-auto absolute right-0 top-[calc(var(--u)*406.5)] w-[max(calc(var(--ud)*460),120px)] max-w-none -translate-y-[13.2%] bg-primary-450 md:bg-transparent" />
        </div>

        {/* 공지사항 — md 이상에서 콘텐츠 폭 × NOTICE_SCALE */}
        <div className="mx-auto mb-8 flex w-full flex-col gap-3 sm:flex-row md:w-[calc(var(--notice-scale)*100%)]">
          <Notice />
        </div>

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
