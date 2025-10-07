"use client";

import { TierData } from "@/interfaces/identity";
import { getRerollTier } from "@/api/tier.api";

import { useEffect, useState } from "react";
import TierLine from "./TierLine";
import { Button, Tooltip, Spinner } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

type RerollTierItem = {
  sinnerName: string;
  identityId: number;
  identityName: string;
  afterProfileImage: string;
  beforeProfileImage: string;
  grade: "S" | "A" | "B";
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType: string[];
  beforeSeason: boolean;
  beforeZoomImage?: string;
  afterZoomImage?: string;
};

const WALPURGIS_ON = false; // 발푸밤 여부

const TierTable = () => {
  const [sortedDataS, setSortedDataS] = useState<TierData[]>([]);
  const [sortedDataA, setSortedDataA] = useState<TierData[]>([]);
  const [sortedDataB, setSortedDataB] = useState<TierData[]>([]);
  const [isSync, setIsSync] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTier = async () => {
      try {
        const list: RerollTierItem[] = await getRerollTier();

        const mapped: TierData[] = list.map((v) => ({
          id: v.identityId,
          name: v.identityName,
          beforeImage: v.beforeProfileImage?.trim(),
          afterImage: v.afterProfileImage?.trim(),
          beforeZoomImage: v.beforeZoomImage,
          afterZoomImage: v.afterZoomImage,
          grade: v.grade,
          type: v.type,
          keywordType: v.keywordType ?? [],
          beforeSeason: v.beforeSeason,
          sinnerName: v.sinnerName,
          character: v.sinnerName,
          season: 0,
        }));
        const uniqById = Array.from(
          mapped
            .reduce((acc, cur) => {
              if (!acc.has(cur.id)) acc.set(cur.id, cur);
              return acc;
            }, new Map<number, TierData>())
            .values()
        );

        const visible = WALPURGIS_ON
          ? uniqById
          : uniqById.filter((m) => m.type !== "발푸르기스의 밤");
        setSortedDataS(visible.filter((m) => m.grade === "S"));
        setSortedDataA(visible.filter((m) => m.grade === "A"));
        setSortedDataB(visible.filter((m) => m.grade === "B"));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTier();
  }, []);

  return (
    <div className="w-full min-w-0">
      {/* 범례 */}
      <div className="flex flex-col md:flex-row gap-2 items-start md:items-center justify-start my-2 text-xs md:text-sm font-sans">
        <div className="flex items-center gap-2">
          <div className="bg-green-900 w-5 h-5 md:w-6 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">발푸르기스의 밤 </span>
          <span className="text-primary-200">(특정기간 획득가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-orange-400 w-5 h-5 md:w-6 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">자판기 교환불가 </span>
          <span className="text-primary-200">(추출가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-red-900 w-5 h-5 md:w-6 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">이번 시즌 획득불가</span>
        </div>
        {/* <div className="ml-auto flex gap-2 items-center">
          <Tooltip
            className="bg-primary-500 text-primary-100 text-xs"
            content={
              <span>체크 시 3 동기화 후 이미지를 확인할 수 있습니다.</span>
            }
          >
            <Button
              className="min-w-20 h-7 flex gap-2 items-center justify-center bg-primary-300 px-2 md:px-4 py-0 md:py-1 font-sansLight text-xs md:text-sm text-primary-100 hover:bg-primary-300 rounded"
              onClick={() => setIsSync((prev) => !prev)}
            >
              <span className="whitespace-nowrap font-sansLight text-xs md:text-sm">
                동기화 일러스트
              </span>
              {isSync ? (
                <FaCheckCircle className="text-primary-200" />
              ) : (
                <FaRegCircle className="text-primary-200" />
              )}
            </Button>
          </Tooltip>
        </div> */}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg overflow-hidden my-8">
          <TierLine
            title="S"
            color="bg-res-red"
            data={sortedDataS}
            isSync={isSync}
          />
          <TierLine
            title="A"
            color="bg-res-orange"
            data={sortedDataA}
            isSync={isSync}
          />
          <TierLine
            title="B"
            color="bg-res-yellow"
            data={sortedDataB}
            isSync={isSync}
          />
        </div>
      )}
    </div>
  );
};

export default TierTable;
