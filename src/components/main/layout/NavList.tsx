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
const CLOSE_DELAY_MS = 150;

interface NavListProps {
  setIsNavOpen: Dispatch<SetStateAction<boolean>>;
  /** 펼침 패널 열림/닫힘 알림 — 헤더가 dim 표시에 사용 */
  onPanelOpenChange?: (isOpen: boolean) => void;
}

const NavList: React.FC<NavListProps> = ({ setIsNavOpen, onPanelOpenChange }) => {
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const containerRef = useRef<HTMLUListElement>(null);
  const isOpen = openCategory !== null;

  useEffect(() => {
    onPanelOpenChange?.(isOpen);
  }, [isOpen, onPanelOpenChange]);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleCategoryOpen = (category: string) => {
    cancelClose();
    setOpenCategory(category);
  };

  // 카테고리 ↔ 패널 사이 여백(mt-6)을 지나는 동안 닫히지 않도록 지연
  const handleCloseDelayed = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => setOpenCategory(null), CLOSE_DELAY_MS);
  };

  const handleLinkClick = () => {
    cancelClose();
    setIsNavOpen(false);
    setOpenCategory(null);
  };

  useEffect(() => cancelClose, []);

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
      onMouseLeave={handleCloseDelayed}
      className="mt-2 mb-2 flex flex-col gap-2
                 md:mb-0 md:mt-0 md:flex-row md:items-center md:gap-6
                 overflow-visible"
    >
      {/* 펼침 패널 배경 — ul/li가 static이라 Navbar(relative/sticky) 기준 전체 폭 */}
      {/* 항상 렌더링하고 height만 전환 — 펼침/접힘 모션 */}
      <li
        aria-hidden
        onMouseEnter={cancelClose}
        onClick={() => setOpenCategory(null)}
        // Header Navbar가 has-[[data-nav-open]]으로 이 요소를 감지해 같이 불투명해짐
        data-nav-open={isOpen || undefined}
        className="absolute left-0 right-0 top-full hidden overflow-hidden bg-primary-500 transition-[height] duration-300 ease-in-out md:block"
        style={{ height: isOpen ? PANEL_HEIGHT_REM + "rem" : 0 }}
      />
      {navCategories.map(({ category, links }) => (
        <li
          key={category}
          onMouseEnter={() => handleCategoryOpen(category)}
          className="relative overflow-visible"
        >
          <button
            type="button"
            onClick={() => handleCategoryOpen(category)}
            onFocus={() => handleCategoryOpen(category)}
            className="p-1 text-primary-100 inline-block group relative"
          >
            <Typography className="font-bold text-xl md:text-base">
              {category}
            </Typography>
            <span
              className={`absolute bottom-0 left-0 h-0.5 w-full origin-left transform bg-primary-200 transition-transform duration-300 ease-in-out group-hover:scale-x-100 ${
                openCategory === category ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>

          {/* 패널 상단 = Navbar 하단. li 하단 → Navbar 하단 간격(md: 24px)만큼 mt-6 보정.
              항상 렌더링하고 opacity/translate 전환, invisible로 닫힌 링크는 탭 포커스 제외 */}
          <ul
            className={`absolute top-full left-1/2 mt-6 w-max -translate-x-1/2 pt-4 transition-[opacity,transform,visibility] duration-300 ease-in-out ${
              isOpen
                ? "visible translate-y-0 opacity-100"
                : "invisible -translate-y-2 opacity-0"
            }`}
          >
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
        </li>
      ))}
    </ul>
  );
};

export default NavList;
