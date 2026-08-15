"use client";

import { TierData } from "@/interfaces/identity";
import type { RerollTierItem } from "@/interfaces/tier";
import { getRerollTier } from "@/api/tierApi";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import TierLine from "./TierLine";
import { Spinner } from "@material-tailwind/react";
// TODO: 업데이트 후 적용 — 동기화 일러스트 기능 복구 시 함께 활성화
// import { Button } from "@material-tailwind/react";
// import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { TIER_KEYS } from "@/constants/queryKeys";
import { QUERY_STALE_TIME, QUERY_GC_TIME } from "@/constants/cacheTime";

import moment from "moment-timezone";
import aprilFoolData from "@/constants/aprilFool.json";

const WALPURGIS_ON = true; // 발푸밤 여부
const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";

const TierTable = () => {
  // TODO: 업데이트 후 적용 — 동기화 일러스트 토글 (현재 비활성, afterImage 고정)
  const [isSync] = useState(false);

  const { data: list, isLoading: loading } = useQuery<RerollTierItem[]>({
    queryKey: TIER_KEYS.reroll,
    queryFn: getRerollTier,
    staleTime: QUERY_STALE_TIME,
    gcTime: QUERY_GC_TIME,
  });

  const processedData = useMemo(() => {
    if (!list)
      return { sss: [], ss: [], s: [], a: [], b: [], c: [], d: [], af: [] };

    const mapped: TierData[] = list.map((v) => ({
      id: v.id,
      name: v.name,
      // TODO: 업데이트 후 적용 — isSync 토글 시 before/after 전환
      // afterImage:
      //   (isSync
      //     ? (v.beforeZoomImage ?? v.afterZoomImage)
      //     : (v.afterZoomImage ?? v.beforeZoomImage)
      //   )?.trim() ?? "",
      afterImage: (v.afterZoomImage ?? v.beforeZoomImage)?.trim() ?? "",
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
          afterImage: aprilFoolData.beforeProfileImage.replace(
            "https://image.baslimbus.info",
            cdn
          ),
          beforeZoomImage: aprilFoolData.beforeZoomImage.replace(
            "https://image.baslimbus.info",
            cdn
          ),
          grade: aprilFoolData.grade as TierData["grade"],
          type: aprilFoolData.type as TierData["type"],
          keywordType: aprilFoolData.keywordType,
          beforeSeason: aprilFoolData.beforeSeason,
          sinnerName: aprilFoolData.sinnerName,
          character: aprilFoolData.sinnerName,
          season: aprilFoolData.season,
        },
      ];
    }

    return {
      sss: visible.filter((m) => m.grade === "SSS"),
      ss: visible.filter((m) => m.grade === "SS"),
      s: visible.filter((m) => m.grade === "S"),
      a: visible.filter((m) => m.grade === "A"),
      b: visible.filter((m) => m.grade === "B"),
      c: visible.filter((m) => m.grade === "C"),
      d: visible.filter((m) => m.grade === "D"),
      af,
    };
  }, [list]);

  return (
    <div className="w-full min-w-0">
      {/* 범례 */}
      <div className="flex items-start justify-between gap-2 md:items-center">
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

        {/* TODO: 업데이트 후 적용 — 동기화 일러스트 버튼 (현재 비활성) */}
        {/*
        <Button
          className="flex min-w-[80px] items-center justify-center gap-2 rounded bg-primary-300 px-1 py-1 font-pretendard-bold text-sm text-primary-100 hover:bg-primary-200 md:px-2 md:text-base"
          placeholder={undefined}
          onClick={() => setIsSync((prev) => !prev)}
        >
          <p className="font-pretendard-bold text-center text-sm text-primary-100">
            <span>동기화 일러스트</span>
          </p>

          {isSync ? (
            <FaCheckCircle className="text-primary-100" />
          ) : (
            <FaRegCircle className="text-primary-100" />
          )}
        </Button>
        */}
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
            title="SSS"
            color="bg-tier-sss"
            data={processedData.sss}
            isSync={isSync}
          />
          <TierLine
            title="SS"
            color="bg-tier-ss"
            data={processedData.ss}
            isSync={isSync}
          />
          <TierLine
            title="S"
            color="bg-tier-s"
            data={processedData.s}
            isSync={isSync}
          />
          <TierLine
            title="A"
            color="bg-tier-a"
            data={processedData.a}
            isSync={isSync}
          />
          <TierLine
            title="B"
            color="bg-tier-b"
            data={processedData.b}
            isSync={isSync}
          />
          <TierLine
            title="C"
            color="bg-tier-c"
            data={processedData.c}
            isSync={isSync}
          />
          <TierLine
            title="D"
            color="bg-tier-d"
            data={processedData.d}
            isSync={isSync}
          />
        </div>
      )}
    </div>
  );
};

export default TierTable;
