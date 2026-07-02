"use client";

import { Fragment } from "react";
import keywordData from "@/constants/keyword.json";
import {
  buildHighlightRegex,
  normalizeKeyword,
  splitItalicSegments,
  SPECIAL_RED_TARGETS,
} from "@/utils/keywordHighlight";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/Tooltip";

interface KeywordHighlightedFilteredProps {
  text: string;
  keywords: string[];
}

const keywordMap = new Map(
  keywordData.map((k) => [normalizeKeyword(k.name), k.content])
);

const renderTooltipContent = (content: string) =>
  splitItalicSegments(content).map((seg, i) =>
    seg.italic ? (
      <i key={i} className="italic opacity-70">
        {seg.text}
      </i>
    ) : (
      <Fragment key={i}>{seg.text}</Fragment>
    )
  );

const KeywordHighlightedFiltered = ({
  text,
  keywords,
}: KeywordHighlightedFilteredProps) => {
  if (text == null || text === "") return <span></span>;

  const regex = buildHighlightRegex(keywords);
  const segments = splitItalicSegments(text);

  const renderPart = (part: string, key: number) => {
    if (keywords.some((k) => k.toLowerCase() === part.toLowerCase())) {
      const content = keywordMap.get(normalizeKeyword(part)) ?? "";
      if (content) {
        return (
          <Tooltip key={key}>
            <TooltipTrigger asChild>
              <span className="text-yellow-500 cursor-help">{part}</span>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs whitespace-pre-line bg-primary-500 font-pretendard-regular text-xs text-primary-100 p-4 border-2 border-primary-200">
              {renderTooltipContent(content)}
            </TooltipContent>
          </Tooltip>
        );
      }
      return (
        <span key={key} className="text-yellow-500">
          {part}
        </span>
      );
    } else if (part.match(/^\[.*?\]$/)) {
      if (SPECIAL_RED_TARGETS.includes(part.toLowerCase())) {
        return (
          <span key={key} className="text-red-500">
            {part}
          </span>
        );
      }
      return (
        <span key={key} className="text-orange-300">
          {part}
        </span>
      );
    } else if (part.toLowerCase() === "정신력") {
      return (
        <span key={key} className="text-light-blue-200">
          {part}
        </span>
      );
    } else if (/^'.*?'$/.test(part)) {
      return (
        <span key={key} className="text-red-500 font-normal">
          {part}
        </span>
      );
    } else {
      return <span key={key}>{part}</span>;
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <span className="font-pretendard-regular text-brown-100 text-sm font-normal">
        {segments.map((seg, segIndex) => {
          const segLines = seg.text.split("\n");
          const rendered = segLines.map((line, lineIndex) => (
            <Fragment key={lineIndex}>
              {line.split(regex).map((part, partIndex) =>
                renderPart(part, partIndex)
              )}
              {lineIndex < segLines.length - 1 && <br />}
            </Fragment>
          ));
          return seg.italic ? (
            <i key={segIndex} className="italic opacity-70">
              {rendered}
            </i>
          ) : (
            <Fragment key={segIndex}>{rendered}</Fragment>
          );
        })}
        <br />
      </span>
    </TooltipProvider>
  );
};

export default KeywordHighlightedFiltered;
