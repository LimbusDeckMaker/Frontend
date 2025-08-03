"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface Menu {
  name: string;
  subTitle?: string;
  image?: string;
  link?: string;
  isNew?: boolean;
  isLimBooks?: boolean;
  disabled?: boolean;
}

const MenuCard = ({ menu }: { menu: Menu }) => {
  return (
    <div className="rounded-lg w-full h-full overflow-hidden">
      <Link href={menu.link || ""}>
        <div className="relative w-full h-full group">
          {/* 배경 이미지 */}

          {/* 배경 이미지 */}
          <Image
            src={menu.image || ""}
            alt={menu.name}
            layout="fill"
            objectFit="cover"
            className="absolute inset-0 rounded-lg transition-transform duration-500 ease-out transform group-hover:scale-110"
            quality={30}
          />

          {/* 오버레이: 배경 이미지 위에 반투명한 레이어 */}
          <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg"></div>

          {/* 텍스트 오버레이 */}
          <div className="relative z-10 text-center flex items-center justify-center h-full p-1">
            <div className="relative">
              <div className="text-white font-sans md:font-sansBold text-xs md:text-base lg:text-xl">
                {menu.name}
              </div>
              <div className="absolute bottom-0 left-0 w-full h-1 bg-primary-200 transform scale-x-0 origin-left transition-transform duration-300 ease-in-out group-hover:scale-x-100"></div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

const NewMenuCard = ({ menu }: { menu: Menu }) => {
  if (menu.disabled) {
    return (
      <div className="relative rounded-lg w-full h-full overflow-hidden bg-primary-200">
        <Image
          src={"assets/menu/disabled.png"}
          alt={"공사중"}
          layout="fill"
          objectFit="cover"
        />
      </div>
    );
  }
  return (
    <Link
      href={menu.link || ""}
      className="rounded-lg w-full h-full overflow-hidden bg-primary-200"
    >
      <div className="relative w-full h-full group flex items-center justify-center gap-2">
        <div className="w-8 h-8 md:w-10 md:h-10 lg:w-10 lg:h-10 bg-primary-300 rounded-full flex-shrink-0"></div>
        <div className="text-primary-100 font-sans md:font-sansBold text-xs md:text-base lg:text-xl">
          {menu.name}
        </div>
      </div>
    </Link>
  );
};

const LimBooksMenuCard = ({ menu }: { menu: Menu }) => {
  return (
    <div className="rounded-lg w-full h-full overflow-hidden">
      <Link href={menu.link || ""}>
        <div className="relative w-full h-full group">
          {/* 배경 이미지 */}

          {/* 배경 이미지 */}
          <Image
            src={menu.image || ""}
            alt={menu.name}
            layout="fill"
            objectFit="cover"
            className="absolute inset-0 rounded-lg transition-transform duration-500 ease-out transform group-hover:scale-110"
            quality={30}
          />

          {/* 오버레이: 배경 이미지 위에 반투명한 레이어 */}
          <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg"></div>

          {/* 텍스트 오버레이 */}
          <div className="relative z-10 text-center sm:text-end flex items-center justify-center h-full py-6">
            <div className="relative">
              <div className="text-white font-sans text-xs md:text-base lg:text-lg">
                {menu.subTitle}
              </div>
              <div className="text-white font-sans md:font-sansBold text-lg md:text-xl lg:text-xl">
                {menu.name}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

const FinalMenuCard = ({ menu }: { menu: Menu }) => {
  return menu?.isLimBooks ? (
    <LimBooksMenuCard menu={menu} />
  ) : menu?.isNew ? (
    <NewMenuCard menu={menu} />
  ) : (
    <MenuCard menu={menu} />
  );
};

export default FinalMenuCard;
