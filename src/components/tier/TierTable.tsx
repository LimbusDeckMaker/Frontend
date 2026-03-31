"use client";

import { TierData } from "@/interfaces/identity";
import { getRerollTier } from "@/api/tier.api";

import { useEffect, useState } from "react";
import TierLine from "./TierLine";
import { Spinner } from "@material-tailwind/react";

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
  season: number;
};

import moment from "moment-timezone";
import aprilFoolData from "@/constants/aprilFool.json";

const WALPURGIS_ON = false; // 발푸밤 여부
const aprilFool = moment.tz("Asia/Seoul").format("MM-DD") === "04-01";

const TierTable = () => {
  const [sortedDataS, setSortedDataS] = useState<TierData[]>([]);
  const [sortedDataA, setSortedDataA] = useState<TierData[]>([]);
  const [sortedDataB, setSortedDataB] = useState<TierData[]>([]);
  const [aprilFoolItem, setAprilFoolItem] = useState<TierData[]>([]);
  const [isSync] = useState(false);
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
          grade: v.grade as any,
          type: v.type,
          keywordType: v.keywordType ?? [],
          beforeSeason: v.beforeSeason,
          sinnerName: v.sinnerName,
          character: v.sinnerName,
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
        setSortedDataS(visible.filter((m) => m.grade === "S"));
        setSortedDataA(visible.filter((m) => m.grade === "A"));
        setSortedDataB(visible.filter((m) => m.grade === "B"));

        if (aprilFool) {
          const cdn = process.env.NEXT_PUBLIC_CDN_URL || "";
          const afMpped: TierData = {
            id: aprilFoolData.identityId,
            name: aprilFoolData.identityName,
            beforeImage: aprilFoolData.beforeProfileImage.replace("https://image.baslimbus.info", cdn),
            afterImage: aprilFoolData.afterProfileImage.replace("https://image.baslimbus.info", cdn),
            beforeZoomImage: aprilFoolData.beforeZoomImage.replace("https://image.baslimbus.info", cdn),
            afterZoomImage: aprilFoolData.afterZoomImage.replace("https://image.baslimbus.info", cdn),
            grade: aprilFoolData.grade as any,
            type: aprilFoolData.type as any,
            keywordType: aprilFoolData.keywordType,
            beforeSeason: aprilFoolData.beforeSeason,
            sinnerName: aprilFoolData.sinnerName,
            character: aprilFoolData.sinnerName,
            season: aprilFoolData.season,
          };
          setAprilFoolItem([afMpped]);
        }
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
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner className="w-8 h-8 text-primary-200" />
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg overflow-hidden my-8">
          {aprilFool && (
            <TierLine
              title="S++"
              color="bg-purple-800"
              data={aprilFoolItem}
              isSync={isSync}
            />
          )}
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
