"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import navCategories from "@/constants/nav.json";
import UserAvatar from "./UserAvatar";

interface NavListMobileProps {
  onClose: () => void;
}

// 좌: 카테고리(143px) / 우: 링크 — 행 사이 구분선
const ROW_CLASS =
  "grid grid-cols-[143px_1fr] border-b border-primary-100/15 py-[22px] last:border-b-0";

export default function NavListMobile({ onClose }: NavListMobileProps) {
  const { data: session, status } = useSession();
  const user = session?.user;

  return (
    // 헤더(Navbar) 바로 아래로 펼침, 좌측 20px 여백 (높이 64는 헤더 모바일 높이)
    <aside className="absolute left-5 right-0 top-full max-h-[calc(100dvh-64px)] overflow-y-auto bg-primary-500 px-[46px] pb-[25px] pt-[15px] font-pretendard-regular text-xl leading-5 md:hidden">
      <div className={ROW_CLASS}>
        {status === "loading" ? (
          <div className="h-5" aria-hidden />
        ) : user ? (
          <button
            type="button"
            className="flex items-center gap-2 text-primary-100"
            onClick={() => signOut()}
          >
            <UserAvatar user={user} />
            Logout
          </button>
        ) : (
          <button
            type="button"
            className="text-left text-primary-100"
            onClick={() => signIn("discord")}
          >
            Login
          </button>
        )}
      </div>

      <nav>
        {navCategories.map(({ category, links }) => (
          <div key={category} className={ROW_CLASS}>
            <h2 className="text-primary-100">{category}</h2>
            <ul className="flex flex-col gap-[35px]">
              {links.map(({ title, link }) => (
                <li key={title}>
                  <Link
                    href={link}
                    onClick={onClose}
                    className="text-primary-200 transition-colors hover:text-primary-100"
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
