"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import errorSubtext from "@/constants/errorSubtext.json";

type Props = {
  kind: "404" | "error";
  mainText: string;
};

export default function ErrorPage({ kind, mainText }: Props) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(Math.floor(Math.random() * errorSubtext.length));
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-[24px] md:gap-[45px] px-4 py-12 md:py-20 text-center">
      <Image
        src="/assets/error/errorDante.png"
        alt="error"
        width={300}
        height={300}
        priority
        className="w-[180px] h-auto md:w-[300px]"
      />
      <p className="font-pretendard-bold text-[24px] md:text-[37px] text-primary-100">
        {kind}
      </p>
      <p className="font-pretendard-regular text-[16px] md:text-[27px] text-primary-100 whitespace-pre-line">
        {mainText}
      </p>
      <p className="font-pretendard-regular text-[16px] md:text-[27px] text-primary-200">
        {errorSubtext[idx]}
      </p>
    </div>
  );
}
