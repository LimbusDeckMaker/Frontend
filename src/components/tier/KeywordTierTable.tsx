"use client";

import { TierData } from "@/interfaces/identity";
import { getKeywordTier } from "@/api/tier.api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import TierLine from "./TierLine";
import { Spinner } from "@material-tailwind/react";

type KeywordTierItem = {
  sinnerName: string;
  identityId: number;
  identityName: string;
  afterProfileImage: string;
  afterZoomImage?: string;
  beforeZoomImage?: string;
  beforeProfileImage: string;
  grade: "S" | "A" | "B" | null;
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType: string[];
  beforeSeason: boolean;
  season: number;
};

const WALPURGIS_ON = false;
const STALE_MS = 5 * 60 * 1000;

const KeywordTierTable = () => {
  const [isSync] = useState(false);

  const { data: list, isLoading: loading } = useQuery<KeywordTierItem[]>({
    queryKey: ["keywordTier"],
    queryFn: getKeywordTier,
    staleTime: STALE_MS,
  });

  const processedData = useMemo(() => {
    if (!list) return { s: [], a: [], b: [], c: [], d: [], e: [], f: [] };

    const visible = WALPURGIS_ON
      ? list
      : list.filter((v) => v.type !== "발푸르기스의 밤");

    const mapToTierData = (v: KeywordTierItem): TierData => ({
      id: v.identityId,
      name: v.identityName,
      beforeImage: v.beforeProfileImage?.trim(),
      afterImage: v.afterProfileImage?.trim(),
      beforeZoomImage: v.beforeZoomImage,
      afterZoomImage: v.afterZoomImage,
      grade: (v.grade ?? "A") as "S" | "A" | "B",
      type: v.type,
      keywordType: v.keywordType ?? [],
      beforeSeason: v.beforeSeason,
      sinnerName: v.sinnerName,
      character: v.sinnerName,
      season: v.season,
    });

    const bleed = new Map<number, TierData>();
    const burn = new Map<number, TierData>();
    const vib = new Map<number, TierData>();
    const rupture = new Map<number, TierData>();
    const sink = new Map<number, TierData>();
    const breath = new Map<number, TierData>();
    const charge = new Map<number, TierData>();

    const put = (bucket: Map<number, TierData>, td: TierData) => {
      if (!bucket.has(td.id)) bucket.set(td.id, td);
    };

    for (const v of visible) {
      const td = mapToTierData(v);
      for (const k of td.keywordType) {
        if (k === "출혈") put(bleed, td);
        else if (k === "화상") put(burn, td);
        else if (k === "진동") put(vib, td);
        else if (k === "파열") put(rupture, td);
        else if (k === "침잠") put(sink, td);
        else if (k === "호흡") put(breath, td);
        else if (k === "충전") put(charge, td);
      }
    }

    return {
      s: Array.from(bleed.values()),
      a: Array.from(burn.values()),
      b: Array.from(vib.values()),
      c: Array.from(rupture.values()),
      d: Array.from(sink.values()),
      e: Array.from(breath.values()),
      f: Array.from(charge.values()),
    };
  }, [list]);

  return (
    <div className="w-full min-w-0">
      {/* 범례 */}
      <div className="flex flex-col md:flex-row gap-2 items-start md:items-center justify-start my-2 text-xs md:text-sm font-sans">
        <div className="flex items-center gap-2">
          <div className="bg-green-900 w-5 md:w-6 h-5 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">발푸르기스의 밤 </span>
          <span className="text-primary-200">(특정기간 획득가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-orange-400 w-5 md:w-6 h-5 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">자판기 교환불가 </span>
          <span className="text-primary-200">(추출가능)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-red-900 w-5 md:w-6 h-5 md:h-6 rounded-sm"></div>
          <span className="text-primary-100">이번 시즌 획득불가</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg overflow-hidden my-8">
          <TierLine
            title="화상"
            color="bg-res-red"
            data={processedData.a}
            isSync={isSync}
          />
          <TierLine
            title="출혈"
            color="bg-res-orange"
            data={processedData.s}
            isSync={isSync}
          />
          <TierLine
            title="진동"
            color="bg-res-yellow"
            data={processedData.b}
            isSync={isSync}
          />
          <TierLine
            title="파열"
            color="bg-res-green"
            data={processedData.c}
            isSync={isSync}
          />
          <TierLine
            title="침잠"
            color="bg-res-blue"
            data={processedData.d}
            isSync={isSync}
          />
          <TierLine
            title="호흡"
            color="bg-res-navy"
            data={processedData.e}
            isSync={isSync}
          />
          <TierLine
            title="충전"
            color="bg-res-purple"
            data={processedData.f}
            isSync={isSync}
          />
        </div>
      )}
    </div>
  );
};

export default KeywordTierTable;
