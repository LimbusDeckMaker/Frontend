"use client";

import { TierData } from "@/interfaces/identity";
import { getRerollTier } from "@/api/tier.api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import TierLine from "./TierLine";
import { Spinner } from "@material-tailwind/react";

type RerollTierItem = {
  id: number;
  name: string;
  character: string;
  beforeZoomImage: string;
  grade: "S" | "A" | "B";
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType?: string[];
  beforeSeason: boolean;
  season: number;
};

import moment from "moment-timezone";
import aprilFoolData from "@/constants/aprilFool.json";

const WALPURGIS_ON = false; // 발푸밤 여부
const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";
const STALE_MS = 5 * 60 * 1000;

const TierTable = () => {
  const [isSync] = useState(false);

  const { data: list, isLoading: loading } = useQuery<RerollTierItem[]>({
    queryKey: ["rerollTier"],
    queryFn: getRerollTier,
    staleTime: STALE_MS,
  });

  const processedData = useMemo(() => {
    if (!list) return { s: [], a: [], b: [], af: [] };

    const mapped: TierData[] = list.map((v) => ({
      id: v.id,
      name: v.name,
      beforeImage: v.beforeZoomImage?.trim() ?? "",
      grade: v.grade,
      type: v.type,
      keywordType: v.keywordType ?? [],
      beforeSeason: v.beforeSeason,
      sinnerName: v.character,
      character: v.character,
      season: v.season,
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

    let af: TierData[] = [];
    if (aprilFool) {
      const cdn = process.env.NEXT_PUBLIC_CDN_URL || "";
      af = [
        {
          id: aprilFoolData.identityId,
          name: aprilFoolData.identityName,
          beforeImage: aprilFoolData.beforeProfileImage.replace(
            "https://image.baslimbus.info",
            cdn
          ),
          beforeZoomImage: aprilFoolData.beforeZoomImage.replace(
            "https://image.baslimbus.info",
            cdn
          ),
          grade: aprilFoolData.grade as any,
          type: aprilFoolData.type as any,
          keywordType: aprilFoolData.keywordType,
          beforeSeason: aprilFoolData.beforeSeason,
          sinnerName: aprilFoolData.sinnerName,
          character: aprilFoolData.sinnerName,
          season: aprilFoolData.season,
        },
      ];
    }

    return {
      s: visible.filter((m) => m.grade === "S"),
      a: visible.filter((m) => m.grade === "A"),
      b: visible.filter((m) => m.grade === "B"),
      af,
    };
  }, [list]);

  return (
    <div className="w-full min-w-0">
      {/* 범례 */}
      <div className="my-2 flex flex-col items-start justify-start gap-2 font-sans text-xs md:flex-row md:items-center md:text-sm">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-sm bg-green-900 md:h-6 md:w-6"></div>
          <span className="text-primary-100">발푸르기스의 밤 </span>
          <span className="text-primary-200">(특정기간 획득가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-sm bg-orange-400 md:h-6 md:w-6"></div>
          <span className="text-primary-100">자판기 교환불가 </span>
          <span className="text-primary-200">(추출가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-sm bg-red-900 md:h-6 md:w-6"></div>
          <span className="text-primary-100">이번 시즌 획득불가</span>
        </div>
      </div>

      {loading ? (
        <div className="flex h-screen items-center justify-center">
          <Spinner className="h-8 w-8 text-primary-200" />
        </div>
      ) : (
        <div className="my-8 flex flex-col gap-2 overflow-hidden rounded-lg">
          {aprilFool && (
            <TierLine
              title="S++"
              color="bg-purple-800"
              data={processedData.af}
              isSync={isSync}
            />
          )}
          <TierLine
            title="S"
            color="bg-res-red"
            data={processedData.s}
            isSync={isSync}
          />
          <TierLine
            title="A"
            color="bg-res-orange"
            data={processedData.a}
            isSync={isSync}
          />
          <TierLine
            title="B"
            color="bg-res-yellow"
            data={processedData.b}
            isSync={isSync}
          />
        </div>
      )}
    </div>
  );
};

export default TierTable;
