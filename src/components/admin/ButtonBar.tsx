'use client';
import { useState } from "react";
import { FaCaretDown } from "react-icons/fa";

type SortOrder = "asc" | "desc";

interface SortState {
  reportCount: SortOrder;
  registrationOrder: SortOrder;
  blockOrder: SortOrder;
}

export const ButtonBar = (): JSX.Element => {
  const [sortState, setSortState] = useState<SortState>({
    reportCount: "asc",
    registrationOrder: "asc",
    blockOrder: "desc",
  });

  const [selectedFilter, setSelectedFilter] = useState<string>("전체");

  const filterOptions = ["전체", "옵션1", "옵션2", "옵션3"];

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const sortGroups: {
    key: keyof SortState;
    label: string;
    labelLeft: number;
    containerWidth: number;
    bgLeft: number;
    ascLeft: number;
    descLeft: number;
    marginLeft: string;
  }[] = [
    {
      key: "reportCount",
      label: "신고 수",
      labelLeft: 0,
      containerWidth: 237,
      bgLeft: 61,
      ascLeft: 73,
      descLeft: 156,
      marginLeft: "",
    },
    {
      key: "registrationOrder",
      label: "등록순",
      labelLeft: 0,
      containerWidth: 233,
      bgLeft: 57,
      ascLeft: 69,
      descLeft: 152,
      marginLeft: "ml-3.5",
    },
    {
      key: "blockOrder",
      label: "차단순",
      labelLeft: 0,
      containerWidth: 233,
      bgLeft: 57,
      ascLeft: 69,
      descLeft: 152,
      marginLeft: "ml-3.5",
    },
  ];

  const handleSortToggle = (key: keyof SortState, order: SortOrder) => {
    setSortState((prev) => ({ ...prev, [key]: order }));
  };

  return (
    <div className="flex items-start min-w-[842px]">
      <div className="fixed w-[842px] h-8 z-[1] flex">
        {/* Sort group: 신고 수 */}
        <div className="w-[237px] h-8 relative">
          <div className="absolute top-0 left-[61px] w-[170px] h-8 bg-primary-450 rounded-[5px]" />
          <div
            className="left-[61px] bg-primary-300 absolute top-0 h-8 rounded-[5px] transition-all duration-200"
            style={{
              width: "85px",
              transform:
                sortState.reportCount === "asc"
                  ? "translateX(0px)"
                  : "translateX(85px)",
            }}
          />
          <button
            className="absolute top-[5px] left-[73px] h-[22px] flex items-center justify-center font-sans font-medium text-primary-100 text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("reportCount", "asc")}
            aria-pressed={sortState.reportCount === "asc"}
          >
            오름차순
          </button>
          <button
            className="absolute top-[5px] left-[156px] h-[22px] flex items-center justify-center font-sans font-medium text-primary-100 text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("reportCount", "desc")}
            aria-pressed={sortState.reportCount === "desc"}
          >
            내림차순
          </button>
          <div className="left-0 font-sans font-bold text-primary-200 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap">
            신고 수
          </div>
        </div>

        {/* Sort group: 등록순 */}
        <div className="w-[233px] h-8 relative ml-3.5">
          <div className="left-[57px] w-[170px] bg-primary-450 absolute top-0 h-8 rounded-[5px]" />
          <div
            className="left-[57px] absolute top-0 h-8 bg-primary-300 rounded-[5px] transition-all duration-200"
            style={{
              width: "85px",
              transform:
                sortState.registrationOrder === "asc"
                  ? "translateX(0px)"
                  : "translateX(85px)",
            }}
          />
          <button
            className="left-[69px] font-sans font-medium text-primary-100 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("registrationOrder", "asc")}
            aria-pressed={sortState.registrationOrder === "asc"}
          >
            오름차순
          </button>
          <button
            className="left-[152px] font-sans font-medium text-primary-100 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("registrationOrder", "desc")}
            aria-pressed={sortState.registrationOrder === "desc"}
          >
            내림차순
          </button>
          <div className="left-0 font-sans font-bold text-primary-200 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap">
            등록순
          </div>
        </div>

        {/* Sort group: 차단순 */}
        <div className="w-[233px] h-8 relative ml-3.5">
          <div className="left-[57px] w-[170px] bg-primary-450 absolute top-0 h-8 rounded-[5px]" />
          <div
            className="absolute top-0 h-8 bg-primary-300 rounded-[5px] transition-all duration-200"
            style={{
              width: "85px",
              left: "57px",
              transform:
                sortState.blockOrder === "asc"
                  ? "translateX(0px)"
                  : "translateX(85px)",
            }}
          />
          <button
            className="left-[69px] font-sans font-medium text-primary-100 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("blockOrder", "asc")}
            aria-pressed={sortState.blockOrder === "asc"}
          >
            오름차순
          </button>
          <button
            className="left-[152px] font-sans font-medium text-primary-100 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer bg-transparent border-0 outline-none p-0"
            onClick={() => handleSortToggle("blockOrder", "desc")}
            aria-pressed={sortState.blockOrder === "desc"}
          >
            내림차순
          </button>
          <div className="left-0 font-sans font-bold text-primary-200 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap">
            차단순
          </div>
        </div>

        {/* Filter dropdown: 전체 */}
        <div className="w-[109px] h-8 relative ml-1">
          <button
            className="left-0 w-[107px] bg-primary-400 absolute top-0 h-8 rounded-[5px] cursor-pointer border-0 outline-none p-0"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
          />
          <div className="left-[31px] font-sans font-bold text-primary-200 absolute top-[5px] h-[22px] flex items-center justify-center text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap pointer-events-none">
            {selectedFilter}
          </div>
          <FaCaretDown
            className="absolute top-3 left-[89px] w-[13px] h-[11px] pointer-events-none text-primary-200"
          />
          {dropdownOpen && (
            <ul
              role="listbox"
              className="absolute top-9 left-0 w-[107px] bg-primary-400 rounded-[5px] z-10 overflow-hidden"
            >
              {filterOptions.map((option) => (
                <li
                  key={option}
                  role="option"
                  aria-selected={selectedFilter === option}
                  className="h-8 flex items-center justify-center font-sans font-bold text-primary-200 text-base text-center tracking-[0] leading-[21.8px] whitespace-nowrap cursor-pointer hover:bg-primary-300 transition-colors duration-150"
                  onClick={() => {
                    setSelectedFilter(option);
                    setDropdownOpen(false);
                  }}
                >
                  {option}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ButtonBar;
