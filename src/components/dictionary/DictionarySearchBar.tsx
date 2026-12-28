import { LuSearch } from "react-icons/lu";

interface DictionarySearchBarProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  onCompositionStart?: () => void;
  onCompositionEnd?: () => void;
}

/** 시안의 폭 전체 밑줄형 검색 바 (도감 목록 공용) */
const DictionarySearchBar = ({
  value,
  onChange,
  ariaLabel,
  placeholder = "검색어를 입력하세요!",
  onCompositionStart,
  onCompositionEnd,
}: DictionarySearchBarProps) => (
  <div className="relative flex-1 border-b border-primary-200 font-pretendard-regular">
    <input
      type="search"
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      className="w-full bg-transparent pb-2 pr-10 text-lg text-primary-100 outline-none placeholder:text-primary-200 lg:text-[22px]"
    />
    <LuSearch className="pointer-events-none absolute bottom-2 right-0 size-6 text-primary-200 lg:size-8" />
  </div>
);

export default DictionarySearchBar;
