/* components/NavListMobile.tsx */
"use client";

import React from "react";
import Link from "next/link";
import { Typography, IconButton } from "@material-tailwind/react";
import { HiOutlineX } from "react-icons/hi";
import navCategories from "@/constants/nav.json";

interface NavListMobileProps {
  onClose: () => void;
}

export default function NavListMobile({ onClose }: NavListMobileProps) {
  return (
    <aside className="fixed top-0 right-0 max-h-screen bg-primary-500 shadow-lg z-50 rounded-bl-2xl flex flex-col">
      {/* 닫기 버튼 */}
      <div className="flex justify-end p-4">
        <IconButton
          variant="text"
          className="h-6 w-6 text-primary-100 hover:bg-transparent"
          ripple={false}
          onClick={onClose}
        >
          <HiOutlineX size={20} />
        </IconButton>
      </div>

      {/* 메뉴 리스트 */}
      <nav className=" flex-1 overflow-y-auto flex flex-col items-center px-7">
        {navCategories.map(({ category, links }) => (
          <div key={category} className="mb-6 min-w-[150px]">
            {/* 카테고리 제목: 항상 밑줄 표시 (text width 만큼) */}
            <div className="relative inline-block mb-2">
              <Typography
                as="h2"
                variant="h6"
                className="text-primary-100 font-sans text-xl"
              >
                {category}
              </Typography>
              <span
                className="
                  absolute bottom-0 left-0 w-full h-0.5 bg-primary-200
                "
              />
            </div>

            <ul className="space-y-2">
              {links.map(({ title, link }) => (
                <li key={title}>
                  {/* 각 링크: hover 시 애니메이션, width는 text width 만큼 */}
                  <Link
                    href={link}
                    onClick={onClose}
                    className="
                      relative inline-block text-base font-medium text-primary-100 group
                    "
                  >
                    {title}
                    <span
                      className="
                        absolute bottom-0 left-0 w-full h-0.5 bg-primary-200
                        transform scale-x-0 origin-left
                        transition-transform duration-300 ease-in-out
                        group-hover:scale-x-100
                      "
                    />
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
