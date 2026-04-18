"use client";

import keywordData from "@/constants/keyword.json";
import {
  buildHighlightRegex,
  SPECIAL_RED_TARGETS,
} from "@/utils/keywordHighlight";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip";

interface KeywordHighlightedFilteredProps {
  text: string;
  keywords: string[];
}

const keywordMap = new Map(
  keywordData.map((k) => [k.name.toLowerCase(), k.content])
);

const KeywordHighlightedFiltered = ({
  text,
  keywords,
}: KeywordHighlightedFilteredProps) => {
  if (text == null || text === "") return <span></span>;

  const regex = buildHighlightRegex(keywords);
  const lines = text.split("\n");

  return (
    <TooltipProvider delayDuration={200}>
      <span className="font-pretendard text-brown-100 text-sm font-normal">
        {lines.map((line, lineIndex) => (
          <span key={lineIndex}>
            {line.split(regex).map((part, index) => {
              // 원본 keyword 이름과 대소문자 무시 비교 (escape된 패턴이 아닌 원본 이름으로 비교해야
              // '찢긴 색채 [루주]' 같이 대괄호가 포함된 키워드도 올바르게 인식됨)
              if (
                keywords.some((k) => k.toLowerCase() === part.toLowerCase())
              ) {
                const content = keywordMap.get(part.toLowerCase()) ?? "";
                if (content) {
                  return (
                    <Tooltip key={index}>
                      <TooltipTrigger asChild>
                        <span className="text-yellow-500 cursor-help">
                          {part}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs whitespace-pre-line bg-primary-500 font-pretendard text-xs text-primary-100">
                        {content}
                      </TooltipContent>
                    </Tooltip>
                  );
                }
                return (
                  <span key={index} className="text-yellow-500">
                    {part}
                  </span>
                );
              } else if (part.match(/^\[.*?\]$/)) {
                if (SPECIAL_RED_TARGETS.includes(part.toLowerCase())) {
                  return (
                    <span key={index} className="text-red-500">
                      {part}
                    </span>
                  );
                }
                return (
                  <span key={index} className="text-orange-300">
                    {part}
                  </span>
                );
              } else if (part.toLowerCase() === "정신력") {
                return (
                  <span key={index} className="text-light-blue-200">
                    {part}
                  </span>
                );
              } else if (/^'.*?'$/.test(part)) {
                return (
                  <span key={index} className="text-red-500 font-normal">
                    {part}
                  </span>
                );
              } else {
                return <span key={index}>{part}</span>;
              }
            })}
            {lineIndex <= lines.length - 1 && <br />}
          </span>
        ))}
      </span>
    </TooltipProvider>
  );
};

export default KeywordHighlightedFiltered;
