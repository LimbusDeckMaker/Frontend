"use client";

import { TierData } from "@/interfaces/identity";
import { getKeywordTier } from "@/api/tier.api";
import { useEffect, useState } from "react";
import TierLine from "./TierLine";
import { Button, Tooltip, Spinner } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

type KeywordTierItem = {
  sinnerName: string;
  identityId: number;
  identityName: string;
  afterProfileImage: string;
  afterZoomImage?: string;
  beforeZoomImage?: string;
  beforeProfileImage: string;
  grade: "S" | "A" | "B" | null; // API에서는 null 가능
  type: "통상" | "이벤트" | "발푸르기스의 밤";
  keywordType: string[]; // ["출혈","화상",...]
  beforeSeason: boolean;
};

// 발푸르기스 노출 토글
const WALPURGIS_ON = false;

const KeywordTierTable = () => {
  const [sortedDataS, setSortedDataS] = useState<TierData[]>([]); // 출혈
  const [sortedDataA, setSortedDataA] = useState<TierData[]>([]); // 화상
  const [sortedDataB, setSortedDataB] = useState<TierData[]>([]); // 진동
  const [sortedDataC, setSortedDataC] = useState<TierData[]>([]); // 파열
  const [sortedDataD, setSortedDataD] = useState<TierData[]>([]); // 침잠
  const [sortedDataE, setSortedDataE] = useState<TierData[]>([]); // 호흡
  const [sortedDataF, setSortedDataF] = useState<TierData[]>([]); // 충전
  const [isSync, setIsSync] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKeywordTier = async () => {
      try {
        const list: KeywordTierItem[] = await getKeywordTier();

        // 1) 발푸르기스 필터링
        const visible = WALPURGIS_ON
          ? list
          : list.filter((v) => v.type !== "발푸르기스의 밤");

        // 2) API → TierData 매핑
        const mapToTierData = (v: KeywordTierItem): TierData => ({
          id: v.identityId,
          name: v.identityName,
          beforeImage: v.beforeProfileImage?.trim(),
          afterImage: v.afterProfileImage?.trim(),
          beforeZoomImage: v.beforeZoomImage,
          afterZoomImage: v.afterZoomImage,
          // grade는 이 화면에서 직접 쓰진 않지만 타입 충족을 위해 기본값 부여
          grade: (v.grade ?? "A") as "S" | "A" | "B",
          type: v.type,
          keywordType: v.keywordType ?? [],
          beforeSeason: v.beforeSeason,
          sinnerName: v.sinnerName,
          // 레거시 호환(optional)
          character: v.sinnerName,
          season: 0,
        });

        // 3) 버킷에 분배 (중복 방지)
        const bleed = new Map<number, TierData>(); // 출혈 (S)
        const burn = new Map<number, TierData>(); // 화상 (A)
        const vib = new Map<number, TierData>(); // 진동 (B)
        const rupture = new Map<number, TierData>(); // 파열 (C)
        const sink = new Map<number, TierData>(); // 침잠 (D)
        const breath = new Map<number, TierData>(); // 호흡 (E)
        const charge = new Map<number, TierData>(); // 충전 (F)

        const put = (bucket: Map<number, TierData>, td: TierData) => {
          if (!bucket.has(td.id)) bucket.set(td.id, td);
        };

        for (const v of visible) {
          const td = mapToTierData(v);
          // 하나의 인격이 여러 키워드에 들어갈 수 있음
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

        // 4) 상태 반영
        setSortedDataS(Array.from(bleed.values()));
        setSortedDataA(Array.from(burn.values()));
        setSortedDataB(Array.from(vib.values()));
        setSortedDataC(Array.from(rupture.values()));
        setSortedDataD(Array.from(sink.values()));
        setSortedDataE(Array.from(breath.values()));
        setSortedDataF(Array.from(charge.values()));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchKeywordTier();
  }, []);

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
            title="화상"
            color="bg-res-red"
            data={sortedDataA}
            isSync={isSync}
          />
          <TierLine
            title="출혈"
            color="bg-res-orange"
            data={sortedDataS}
            isSync={isSync}
          />
          <TierLine
            title="진동"
            color="bg-res-yellow"
            data={sortedDataB}
            isSync={isSync}
          />
          <TierLine
            title="파열"
            color="bg-res-green"
            data={sortedDataC}
            isSync={isSync}
          />
          <TierLine
            title="침잠"
            color="bg-res-blue"
            data={sortedDataD}
            isSync={isSync}
          />
          <TierLine
            title="호흡"
            color="bg-res-navy"
            data={sortedDataE}
            isSync={isSync}
          />
          <TierLine
            title="충전"
            color="bg-res-purple"
            data={sortedDataF}
            isSync={isSync}
          />
        </div>
      )}
    </div>
  );
};

export default KeywordTierTable;
