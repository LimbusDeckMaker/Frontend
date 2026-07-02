import React from "react";
import Image from "next/image";
import keyword_data from "@/constants/keyword.json";
import KeywordHighlightedFiltered from "@/components/detail/KeywordHighlightedFiltered";
import { normalizeKeyword } from "@/utils/keywordHighlight";

interface KeywordProps {
  keywords: string[];
}

const Keyword = ({ keywords }: KeywordProps) => {
  return (
    <div className="columns-1 gap-x-2 px-2 sm:columns-2 lg:columns-3">
      {keywords.map((keyword, index) => {
        const normalized = normalizeKeyword(keyword);
        const keywordInfo = keyword_data.find(
          (item) => normalizeKeyword(item.name) === normalized
        );
        if (keywordInfo?.content) {
          const name = keywordInfo.name;
          const content = keywordInfo.content;
          const encoded = encodeURIComponent(name);

          return (
            <div
              key={index}
              className="mb-2 break-inside-avoid rounded-md bg-gradient-to-r from-primary-400 to-primary-450 px-4 py-4 font-pretendard-regular sm:px-5"
            >
              <Image
                src={`/assets/keyword/${encoded}.webp`}
                alt={`${name} 아이콘`}
                className="inline-block mr-1 mb-[2px]"
                width={18}
                height={18}
                quality={10}
                loading="lazy"
                unoptimized
                style={{ width: 18, height: 18 }}
              />
              <span>{keyword}</span>
              <br />
              <KeywordHighlightedFiltered text={content} keywords={keywords} />
            </div>
          );
        }
        return null;
      })}
    </div>
  );
};

export default Keyword;
