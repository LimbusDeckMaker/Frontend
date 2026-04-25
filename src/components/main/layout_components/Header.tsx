"use client";

import React, { useState, useEffect } from "react";
import { Navbar, Typography, IconButton } from "@material-tailwind/react";
import { Button } from "@/ui/Button/Button";
import { FaDiscord } from "react-icons/fa";
import { HiMenuAlt3, HiOutlineX } from "react-icons/hi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NavList from "./NavList";
import NavListMobile from "./NavListMobile";
import { useSession, signIn, signOut } from "next-auth/react";

const Header = () => {
  const [openNav, setOpenNav] = useState(false);
  const location = useRouter();
  const { data: session, status } = useSession();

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

  return (
    <Navbar className="mx-auto max-w-full px-4 md:px-16 py-3 rounded-none border-none bg-primary-400 overflow-visible relative z-50">
      <div className="w-full max-w-7xl mx-auto md:h-14 flex items-center justify-between text-blue-gray-900">
        {" "}
        <div className="flex gap-2 items-center">
          <Link href="/">
            <Image
              src="/assets/logo.webp"
              alt="logo"
              className="h-6 w-6 md:h-10 md:w-10"
              width={1024}
              height={1024}
            />
          </Link>
          <div className="flex items-center gap-[20px] mr-4">
            <Typography
              as="a"
              href="/"
              variant="h4"
              className="cursor-pointer py-1.5 font-semibold text-lg md:text-2xl text-primary-100"
            >
              단테의 빵과 수프
            </Typography>

            {status === "loading" ? (
              <Button
                size="mb-small"
                className="bg-primary-450 text-primary-300 font-bold opacity-50"
                leftIcon={<FaDiscord />}
                disabled
              >
                로그인
              </Button>
            ) : session ? (
              <div className="flex items-center gap-2">
                {session.user.avatar ? (
                  <Image
                    src={session.user.avatar}
                    alt={session.user.username}
                    width={28}
                    height={28}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-primary-300 flex items-center justify-center text-xs text-primary-100 font-bold">
                    {session.user.username?.[0]?.toUpperCase() ?? "?"}
                  </div>
                )}
                <span className="text-primary-200 text-sm hidden sm:block">
                  {session.user.username}
                </span>
                <Button
                  size="mb-small"
                  className="bg-primary-450 text-primary-300 font-bold"
                  onClick={() => signOut()}
                >
                  로그아웃
                </Button>
              </div>
            ) : (
              <Button
                size="mb-small"
                className="bg-primary-450 text-primary-300 font-bold"
                leftIcon={<FaDiscord />}
                onClick={() => signIn("discord")}
              >
                로그인
              </Button>
            )}
          </div>
        </div>
        {/* 데스크탑 네비 */}
        <div className="hidden md:block">
          <NavList setIsNavOpen={setOpenNav} />
        </div>
        {/* 모바일 햄버거 버튼 */}
        <IconButton
          variant="text"
          className="md:hidden h-6 w-6 text-primary-100 hover:bg-transparent"
          ripple={false}
          onClick={() => setOpenNav((prev) => !prev)}
        >
          {openNav ? <HiOutlineX size={20} /> : <HiMenuAlt3 size={20} />}
        </IconButton>
      </div>

      {/* 모바일 사이드 메뉴 */}
      {openNav && (
        <div
          className="
       fixed inset-y-0 right-0 w-64
       shadow-lg z-50 md:hidden
     "
        >
          <NavListMobile onClose={() => setOpenNav(false)} />
        </div>
      )}
    </Navbar>
  );
};

export default Header;
