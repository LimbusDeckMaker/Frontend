"use client";

import React, {
  Dispatch,
  SetStateAction,
  useState,
  useRef,
  useEffect,
} from "react";
import { Typography } from "@material-tailwind/react";
import Link from "next/link";
import navCategories from "@/constants/nav.json";

// 패널 높이 = 가장 긴 컬럼(링크 수 × 항목 높이 2.5rem) + 상하 여백 3rem
const MAX_LINK_COUNT = Math.max(...navCategories.map(({ links }) => links.length));
const PANEL_HEIGHT_REM = MAX_LINK_COUNT * 2.5 + 3;

interface NavListProps {
  setIsNavOpen: Dispatch<SetStateAction<boolean>>;
}

const NavList: React.FC<NavListProps> = ({ setIsNavOpen }) => {
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const containerRef = useRef<HTMLUListElement>(null);
  const isOpen = openCategory !== null;

  const handleCategoryClick = (category: string) => {
    setOpenCategory((prev) => (prev === category ? null : category));
  };

  const handleLinkClick = () => {
    setIsNavOpen(false);
    setOpenCategory(null);
  };

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenCategory(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <ul
      ref={containerRef}
      className="mt-2 mb-2 flex flex-col gap-2
                 md:mb-0 md:mt-0 md:flex-row md:items-center md:gap-6
                 overflow-visible"
    >
      {/* 펼침 패널 배경 — ul/li가 static이라 Navbar(relative/sticky) 기준 전체 폭 */}
      {isOpen && (
        <li
          aria-hidden
          onClick={() => setOpenCategory(null)}
          // Header Navbar가 has-[[data-nav-open]]으로 이 요소를 감지해 같이 불투명해짐
          data-nav-open
          className="absolute left-0 right-0 top-full hidden bg-primary-500 md:block"
          style={{ height: PANEL_HEIGHT_REM + "rem" }}
        />
      )}
      {navCategories.map(({ category, links }) => (
        <li key={category} className="relative overflow-visible">
          <button
            type="button"
            onClick={() => handleCategoryClick(category)}
            className="p-1 text-primary-100 inline-block group relative"
          >
            <Typography className="font-bold text-xl md:text-base">
              {category}
            </Typography>
            <span
              className={`absolute bottom-0 left-0 h-0.5 w-full origin-left transform bg-primary-200 transition-transform duration-300 ease-in-out group-hover:scale-x-100 ${
                isOpen && openCategory === category
                  ? "scale-x-100"
                  : "scale-x-0"
              }`}
            />
          </button>

          {isOpen && (
            // 패널 상단 = Navbar 하단. li 하단 → Navbar 하단 간격(md: 24px)만큼 mt-6 보정
            <ul className="absolute top-full left-1/2 mt-6 w-max -translate-x-1/2 pt-4">
              {links.map(({ title, link }) => (
                <li key={title}>
                  <Link
                    href={link}
                    onClick={handleLinkClick}
                    className="block px-4 py-2 text-center"
                  >
                    <Typography
                      as="span"
                      className="block font-sans text-base text-primary-100 transition-colors hover:text-primary-200 md:text-sm"
                    >
                      {title}
                    </Typography>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};

export default NavList;
