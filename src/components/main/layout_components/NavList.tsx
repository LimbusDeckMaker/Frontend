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

  // 외부 클릭 감지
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
      className="mt-2 mb-2 flex flex-col gap-2 md:mb-0 md:mt-0 md:flex-row md:items-center md:gap-6 overflow-visible"
    >
      {navCategories.map(({ category, links }) => (
        <li key={category} className="relative overflow-visible">
          <button
            type="button"
            onClick={() => handleCategoryClick(category)}
            className="p-1 text-primary-100 inline-block group relative"
          >
            <Typography className="font-sansBold">{category}</Typography>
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
            <ul className="absolute top-full left-0 mt-1 w-max bg-primary-400 shadow-lg rounded-lg z-50">
              {links.map(({ title, link }) => {
                const isActive = pathname === link;
                return (
                  <li key={title} onClick={handleLinkClick}>
                    <Link href={link} legacyBehavior>
                      <a>
                        <Typography
                          className={`
                            block px-4 py-2 whitespace-nowrap text-base md:text-sm font-sansBold
                            ${
                              isActive
                                ? "text-white"
                                : "text-primary-100 hover:bg-primary-100 hover:text-primary-300 rounded"
                            }
                          `}
                        >
                          {title}
                        </Typography>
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
