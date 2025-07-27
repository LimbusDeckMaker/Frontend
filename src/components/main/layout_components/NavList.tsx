/* components/NavList.tsx */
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
import { usePathname } from "next/navigation";
import navCategories from "@/constants/nav.json";

interface NavListProps {
  setIsNavOpen: Dispatch<SetStateAction<boolean>>;
}

const NavList: React.FC<NavListProps> = ({ setIsNavOpen }) => {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const containerRef = useRef<HTMLUListElement>(null);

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
              className="
                absolute bottom-0 left-0 w-full h-0.5 bg-primary-200
                transform scale-x-0 origin-left
                transition-transform duration-300 ease-in-out
                group-hover:scale-x-100
              "
            />
          </button>

          {openCategory === category && (
            <ul className="absolute top-full left-1/2 transform -translate-x-1/2 w-max bg-primary-400 shadow-lg rounded-lg z-50">
              {links.map(({ title, link }) => {
                const isActive = pathname === link;
                return (
                  <li key={title} onClick={handleLinkClick}>
                    <Link href={link} legacyBehavior>
                      <a>
                        <div className="px-4 py-2 w-full">
                          <div className="px-2 py-1 w-full group hover:bg-primary-100 rounded-full flex justify-center">
                            <Typography
                              as="span"
                              className={`
                                block text-base md:text-sm font-sansBold
                                ${
                                  isActive
                                    ? "text-white"
                                    : "text-primary-100 group-hover:text-primary-400"
                                }
                              `}
                            >
                              {title}
                            </Typography>
                          </div>
                        </div>
                      </a>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};

export default NavList;
