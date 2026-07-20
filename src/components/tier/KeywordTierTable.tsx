"use client";

import { TierData } from "@/interfaces/identity";
import type { KeywordTierItem } from "@/interfaces/tier";
import { getKeywordTier } from "@/api/tierApi";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import TierLine from "./TierLine";
import { Spinner } from "@material-tailwind/react";
import { TIER_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";

const WALPURGIS_ON = false;

const KeywordTierTable = () => {
  const [isSync] = useState(false);

  const { data: list, isLoading: loading } = useQuery<KeywordTierItem[]>({
    queryKey: TIER_KEYS.keyword,
    queryFn: getKeywordTier,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const processedData = useMemo(() => {
    if (!list) return { s: [], a: [], b: [], c: [], d: [], e: [], f: [] };

    const visible = WALPURGIS_ON
      ? list
      : list.filter((v) => v.type !== "발푸르기스의 밤");

    const TITLE_KEYWORDS = new Set(["출혈", "화상", "진동", "파열", "침잠", "호흡", "충전"]);

    const mapToTierData = (v: KeywordTierItem): TierData => ({
      id: v.id,
      name: v.name,
      afterImage: (v.afterZoomImage ?? v.beforeZoomImage)?.trim() ?? "",
      grade: "A",
      type: v.type,
      keywordType: v.keyword.filter((k) => TITLE_KEYWORDS.has(k)),
      beforeSeason: v.beforeSeason,
      sinnerName: v.character,
      character: v.character,
      season: v.season,
    });

    const bleedById = new Map<number, TierData>();
    const burnById = new Map<number, TierData>();
    const vibById = new Map<number, TierData>();
    const ruptureById = new Map<number, TierData>();
    const sinkById = new Map<number, TierData>();
    const breathById = new Map<number, TierData>();
    const chargeById = new Map<number, TierData>();

    const put = (bucket: Map<number, TierData>, td: TierData) => {
      if (!bucket.has(td.id)) bucket.set(td.id, td);
    };

    for (const v of visible) {
      const td = mapToTierData(v);
      for (const k of td.keywordType) {
        if (k === "출혈") put(bleedById, td);
        else if (k === "화상") put(burnById, td);
        else if (k === "진동") put(vibById, td);
        else if (k === "파열") put(ruptureById, td);
        else if (k === "침잠") put(sinkById, td);
        else if (k === "호흡") put(breathById, td);
        else if (k === "충전") put(chargeById, td);
      }
    }

    return {
      s: Array.from(bleedById.values()),
      a: Array.from(burnById.values()),
      b: Array.from(vibById.values()),
      c: Array.from(ruptureById.values()),
      d: Array.from(sinkById.values()),
      e: Array.from(breathById.values()),
      f: Array.from(chargeById.values()),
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
