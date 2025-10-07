"use client";

import Image from "next/image";
import { Fragment, useMemo } from "react";
import styles from "./DeckBuildingWrap.module.css";

export interface SelectItem {
  key: string | number;
  name: string;
  gradeImgSrc?: string | null;
  selected: boolean;
}

/** ---- 모듈 스코프로 이동: 타입/정렬 기준/도우미 ---- */
type Grade = "WAW" | "ALEPH" | "HE" | "TETH" | "ZAYIN" | "UNKNOWN";

const gradeOrder: Record<Grade, number> = {
  WAW: 0,
  ALEPH: 1,
  HE: 2,
  TETH: 3,
  ZAYIN: 4,
  UNKNOWN: 5,
};

const getGrade = (src?: string | null): Grade => {
  if (!src) return "UNKNOWN";
  const token = src.split("/").pop()?.split(".")[0];
  switch (token) {
    case "WAW":
    case "ALEPH":
    case "HE":
    case "TETH":
    case "ZAYIN":
      return token;
    default:
      return "UNKNOWN";
  }
};

interface ProcessedItem extends SelectItem {
  __idx: number;
  __grade: Grade;
}
/** ---------------------------------------------------- */

interface CardSelectSectionProps {
  label: string;
  items: SelectItem[];
  onSelect: (key: string | number) => void;
}

export default function CardSelectSection({
  label,
  items,
  onSelect,
}: CardSelectSectionProps) {
  const isEGO = label === "E.G.O";

  // 항상 ProcessedItem 형태로 만들고, E.G.O일 때만 등급 기준으로 정렬
  const processed = useMemo<ProcessedItem[]>(() => {
    const base = items.map<ProcessedItem>((it, idx) => ({
      ...it,
      __idx: idx,
      __grade: getGrade(it.gradeImgSrc),
    }));

    if (!isEGO) return base;

    return [...base].sort((a, b) => {
      const oa = gradeOrder[a.__grade] ?? 99;
      const ob = gradeOrder[b.__grade] ?? 99;
      return oa === ob ? a.__idx - b.__idx : oa - ob;
    });
  }, [items, isEGO]);

  return (
    <>
      {/* 섹션 라벨 */}
      <div className="mb-2 bg-primary-300 text-primary-100 font-sansBold w-[80px] h-[20px] md:w-[110px] md:h-[30px] text-xs md:text-sm text-center rounded flex items-center justify-center">
        {label}
      </div>

      {/* 리스트 */}
      <div
        className={`rounded-b-lg max-h-[30vh] sm:max-h-[50vh] overflow-y-auto ${styles.scrollXTouch}`}
      >
        <ul className="space-y-3">
          {processed.map((item, i) => {
            const currGrade = isEGO ? item.__grade : null;
            const prevGrade = isEGO && i > 0 ? processed[i - 1].__grade : null;
            const showGradeHeader =
              isEGO && (i === 0 || currGrade !== prevGrade);

            return (
              <Fragment key={item.key}>
                {showGradeHeader && (
                  <div className="mt-3">
                    <div className="text-primary-100 font-sansBold text-xs md:text-sm">
                      {currGrade}
                    </div>
                    <div className="mt-1 h-px w-full bg-primary-300 opacity-60" />
                  </div>
                )}
                <li
                  className="flex items-center justify-between cursor-pointer bg-primary-450 rounded-full py-1"
                  onClick={() => onSelect(item.key)}
                >
                  <div className="w-[80px] md:w-[100px] h-auto flex justify-center">
                    {item.gradeImgSrc ? (
                      <Image
                        src={item.gradeImgSrc}
                        alt={`${label} grade`}
                        className="h-[25px] md:h-[28px] w-auto"
                        width={100}
                        height={35}
                        quality={10}
                        loading="lazy"
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-1 items-center justify-center text-primary-100 ">
                    <span className="text-xs sm:text-sm md:text-base">
                      {item.name}
                    </span>
                  </div>

                  <div
                    className={`w-[20px] md:w-[24px] h-[20px] md:h-[24px] rounded-full border-2 m-2 flex items-center justify-center ${
                      item.selected
                        ? "border-primary-200 bg-primary-200"
                        : "border-primary-200"
                    }`}
                  >
                    {item.selected && (
                      <svg
                        className="w-3 h-3 text-black"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </li>
              </Fragment>
            );
          })}
        </ul>
      </div>
    </>
  );
}
