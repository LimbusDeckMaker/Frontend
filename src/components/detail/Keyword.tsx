import React from "react";
import Image from "next/image";
import keyword_data from "@/constants/keyword.json";
// import keyword_names from "@/constants/keyword_names.json";
import KeywordHighlighted from "@/components/detail/KeywordHighlighted";

interface KeywordProps {
  keywords: string[];
}

// 바꿀 부분만
const Keyword = ({ keywords }: KeywordProps) => {
  return (
    <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4">
      {keywords.map((keyword, index) => {
        const keywordInfo = keyword_data.find((item) => item.name === keyword);
        if (keywordInfo?.content) {
          const name = keywordInfo.name;
          const content = keywordInfo.content;
          const encoded = encodeURIComponent(name);

          return (
            <div key={index} className="p-4 rounded-md bg-primary-500">
              <Image
                src={`/assets/keyword/${encoded}.webp`}
                alt={`${name} 아이콘`}
                className="inline-block mr-1 mb-[2px]"
                width={18}
                height={18}
                quality={10}
                loading="lazy"
                unoptimized
              />
              <span>{keyword}</span>
              <br />
              <KeywordHighlighted text={content} />
            </div>
          );
        }
        return null;
      })}
    </div>
  );
};

export default Keyword;
