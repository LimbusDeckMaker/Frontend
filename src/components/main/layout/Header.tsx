"use client";

import React, { useState, useEffect } from "react";
import { Navbar, Typography, IconButton } from "@material-tailwind/react";
import { Button } from "@/ui/Button";
import { FaDiscord } from "react-icons/fa";
import { HiMenuAlt3, HiOutlineX } from "react-icons/hi";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import NavList from "./NavList";
import NavListMobile from "./NavListMobile";
import { signIn, signOut, useSession } from "next-auth/react";

const Header = () => {
  const [openNav, setOpenNav] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const location = useRouter();
  const isMainPage = usePathname() === "/";
  const { data: session, status } = useSession();
  const user = session?.user;

  // 데스크탑으로 리사이즈 시 자동 닫기
  useEffect(() => {
    const handler = () => window.innerWidth >= 640 && setOpenNav(false);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  // 라우팅 시 닫기
  useEffect(() => {
    setOpenNav(false);
  }, [location]);

  // (선택) 백드롭 스크롤 잠금
  useEffect(() => {
    document.body.style.overflow = openNav ? "hidden" : "";
  }, [openNav]);

  const logoutButton = user && (
    <Button
      size="sm"
      className="bg-primary-450 px-2 font-sansBold text-base text-primary-300 [&_svg]:size-5"
      onClick={() => signOut()}
    >
      {user.image ? (
        <Image
          src={user.image}
          alt=""
          width={20}
          height={20}
          className="h-5 w-5 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-300 text-[10px] font-bold text-primary-100">
          {user.name?.[0]?.toUpperCase() ?? "?"}
        </div>
      )}
      <span className="mt-1">로그아웃</span>
    </Button>
  );

  return (
    <>
      {/* nav(데스크탑 펼침 패널·모바일 메뉴) 열릴 때 dim — 공지 팝업과 동일하게 헤더(z-50) 아래 z-40.
          공지 팝업(data-notice-popup)이 떠 있으면 팝업 dim이 이미 깔려 있으므로 숨겨 중복 방지 */}
      <div
        aria-hidden="true"
        onClick={() => setOpenNav(false)}
        className={`fixed inset-0 z-40 bg-primary-500/70 transition-opacity duration-300 [body:has([data-notice-popup])_&]:opacity-0 ${
          openNav || isPanelOpen ? "opacity-100" : "opacity-0"
        } ${openNav ? "pointer-events-auto" : "pointer-events-none"}`}
      />
      {/* 메인 페이지는 배너 sticky scroll 구간 동안만 header 상단 고정 — 지나면 MainStickyScroll이 data-main-header 요소에 --main-header-offset(음수)을 써서 밀어 올림.
        높이(64 / md 80)는 globals.css --main-header-h와 일치해야 함 */}
      <Navbar
        data-main-header={isMainPage || undefined}
        className={`${isMainPage ? "sticky top-[var(--main-header-offset,0px)]" : "relative"} z-50 mx-auto max-w-full overflow-visible rounded-none border-none bg-primary-500 px-4 py-3 has-[[data-nav-open]]:bg-opacity-100 has-[[data-nav-open]]:backdrop-blur-none has-[[data-nav-open]]:backdrop-saturate-100 md:px-16`}
      >
        <div className="mx-auto flex h-10 w-full max-w-7xl items-center justify-between text-blue-gray-900 md:h-14">
          {" "}
          <div className="flex items-center gap-2">
            <Link href="/">
              <Image
                src="/assets/logo.webp"
                alt="logo"
                className="h-6 w-6 md:h-10 md:w-10"
                width={1024}
                height={1024}
              />
            </Link>
            <div className="mr-4 flex items-center gap-[20px] md:mr-0">
              <Typography
                as="a"
                href="/"
                variant="h4"
                className="cursor-pointer py-1.5 text-lg font-semibold text-primary-100 md:text-2xl"
              >
                단테의 빵과 수프
              </Typography>

              {status === "loading" ? (
                <div className="h-7 w-[90px] md:hidden" aria-hidden />
              ) : user ? (
                <div className="md:hidden">{logoutButton}</div>
              ) : (
                <Button
                  size="sm"
                  className="bg-primary-450 px-2 font-sansBold text-base text-primary-300 md:hidden [&_svg]:size-5"
                  onClick={() => signIn("discord")}
                >
                  <FaDiscord />
                  <span className="mt-1">로그인</span>
                </Button>
              )}
            </div>
          </div>
          {/* 데스크탑 네비 */}
          <div className="hidden md:block">
            <NavList
              setIsNavOpen={setOpenNav}
              onPanelOpenChange={setIsPanelOpen}
            />
          </div>
          {/* 데스크탑 로그인/로그아웃 — 우측 */}
          {status === "loading" ? (
            <div className="hidden h-8 w-[65px] md:block" aria-hidden />
          ) : user ? (
            <div className="hidden md:block">{logoutButton}</div>
          ) : (
            <button
              type="button"
              className="hidden font-sansBold text-base text-primary-200 transition-colors hover:text-primary-100 md:block"
              onClick={() => signIn("discord")}
            >
              Login
            </button>
          )}
          {/* 모바일 햄버거 버튼 */}
          <IconButton
            variant="text"
            className="h-6 w-6 text-primary-100 hover:bg-transparent md:hidden"
            ripple={false}
            onClick={() => setOpenNav((prev) => !prev)}
          >
            {openNav ? <HiOutlineX size={20} /> : <HiMenuAlt3 size={20} />}
          </IconButton>
        </div>

        {/* 모바일 사이드 메뉴 */}
        {openNav && (
          <div className="fixed inset-y-0 right-0 z-50 w-64 shadow-lg md:hidden">
            <NavListMobile onClose={() => setOpenNav(false)} />
          </div>
        )}
      </Navbar>
    </>
  );
};

export default Header;
