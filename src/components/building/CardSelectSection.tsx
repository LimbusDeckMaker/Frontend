"use client";

import Image from "next/image";
import { Fragment, useMemo } from "react"; // ✅ 추가
import styles from "./DeckBuildingWrap.module.css";

export interface SelectItem {
  key: string | number;
  name: string;
  gradeImgSrc?: string | null;
  selected: boolean;
}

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
  // ✅ 등급 추출 & 정렬 우선순위 (EGO일 때만 사용)
  const isEGO = label === "E.G.O";
  const getGrade = (src?: string | null) =>
    src ? src.split("/").pop()!.split(".")[0] : "UNKNOWN";

  const gradeOrder: Record<string, number> = {
    WAW: 0,
    ALEPH: 1,
    HE: 2,
    TETH: 3,
    ZAYIN: 4,
    UNKNOWN: 5,
  };

  // ✅ E.G.O일 땐 등급 순으로 안정 정렬
  const processed = useMemo(() => {
    if (!isEGO) return items;
    return [...items]
      .map((it, idx) => ({
        ...it,
        __idx: idx,
        __grade: getGrade(it.gradeImgSrc),
      }))
      .sort((a, b) => {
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
            // ✅ E.G.O 전용: 등급 헤더 표시 여부
            const currGrade = isEGO ? getGrade(item.gradeImgSrc) : null;
            const prevGrade =
              isEGO && i > 0
                ? getGrade((processed[i - 1] as any).gradeImgSrc)
                : null;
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
