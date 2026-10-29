import React from "react";
import PrivacyPolicy from "@/components/main/layout/PrivacyPolicy";
import ScrollToTopButton from "@/components/main/layout/ScrollToTopButton";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="w-full bg-primary-500 px-4 py-6 md:px-16">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Image
              src="/assets/logo.webp"
              alt="footer_logo"
              className="h-8 w-8 md:h-10 md:w-10"
              width={1024}
              height={1024}
              quality={10}
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 512px"
            />
            <p className="text-md font-title text-primary-100">
              단테의 빵과 수프
            </p>
          </div>
          <ScrollToTopButton />
        </div>

        <div className="mt-4 pl-[38px] text-xs font-light text-primary-200 md:pl-[46px]">
          <p>
            단테의 빵과 수프는 프로젝트 문 공식 서비스가 아닙니다.
            <br />
            모든 게임 아트워크, 정보, 에셋의 권리와 저작권은 해당 저작권자의
            소유입니다.
          </p>
          <p className="mt-3 opacity-50">2025.01.21 Ver.NextJS 1.0.0</p>
          <p className="mt-3">
            bas.limbus@gmail.com
            <br />
            문의사항 또는 버그 제보
          </p>
        </div>

        <div className="mt-6 flex items-end justify-between pl-[38px] text-xs font-light text-primary-200 md:pl-[46px] md:text-sm">
          <p>© 2025 baslimbus</p>
          <PrivacyPolicy />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
