import keywords from "@/constants/keyword.json";
import {
  buildHighlightRegex,
  SPECIAL_RED_TARGETS,
} from "@/utils/keywordHighlight";

interface KeywordHighlightedProps {
  text: string;
}

const KeywordHighlightedComponent = ({ text }: KeywordHighlightedProps) => {
  if (text == null || text === "") return <span></span>;

  const keywordNames = keywords.map((k) => k.name);
  const regex = buildHighlightRegex(keywordNames);
  const lines = text.split("\n");

  return (
    <span className="font-pretendard-regular text-brown-100 text-sm font-normal">
      {lines.map((line, lineIndex) => (
        <span key={lineIndex}>
          {line.split(regex).map((part, index) => {
            if (
              keywordNames.some(
                (keyword) => keyword.toLowerCase() === part.toLowerCase()
              )
            ) {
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
  );
};

export default KeywordHighlightedComponent;
