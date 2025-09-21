"use client";

import { TierData } from "@/interfaces/identity";
import { getIdentity } from "@/api/dictionaryApi";
import { IdentityOptions } from "@/interfaces/identity";
import { useEffect, useState } from "react";
import TierLine from "./TierLine";
import { Button, Tooltip, Spinner } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

const KeywordTierTable = () => {
  const [sortedDataS, setSortedDataS] = useState<TierData[]>([]);
  const [sortedDataA, setSortedDataA] = useState<TierData[]>([]);
  const [sortedDataB, setSortedDataB] = useState<TierData[]>([]);
  const [sortedDataC, setSortedDataC] = useState<TierData[]>([]);
  const [sortedDataD, setSortedDataD] = useState<TierData[]>([]);
  const [sortedDataE, setSortedDataE] = useState<TierData[]>([]);
  const [sortedDataF, setSortedDataF] = useState<TierData[]>([]);
  const [isSync, setIsSync] = useState(false);
  const [data, setData] = useState<TierData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const options: IdentityOptions = {
      sinner: [],
      season: [],
      grade: ["3"],
      affiliation: [],
      keyword: [],
      etcKeyword: [],
      resources: [],
      types: [],
      minSpeed: 1,
      maxSpeed: 9,
      minWeight: 1,
      maxWeight: 9,
    };

    const fetchIdentity = async () => {
      try {
        const data = await getIdentity(options);
        setData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchIdentity();
  }, []);

  // ----- 분류 기준 -----
  const S = [
    136, 135, 130, 100, 119, 128, 142, 102, 27, 127, 125, 10, 20, 6, 65, 72, 64,
    34, 101, 30, 57, 29, 82, 90, 48,
  ];
  const A = [139, 138, 137, 134, 103, 40, 91, 83, 92];
  const B = [13, 154, 53, 110, 122, 93, 113, 112, 124, 111, 150, 37, 149];
  const C = [
    157, 156, 155, 148, 147, 146, 145, 141, 140, 121, 12, 123, 129, 133, 32,
    126, 44, 84, 26, 52, 95, 18,
  ];
  const D = [153, 152, 120, 118, 61, 114, 85, 94, 41, 79, 96, 97];
  const E = [151, 132, 131, 88, 98, 75, 78, 89, 87, 54];
  const F = [143, 115, 116, 117, 81, 66, 3, 38, 23, 47];

  const sortData = (data: TierData[], criteria: number[]) =>
    criteria
      .map((id) => data.find((item) => item.id === id))
      .filter((item) => item !== undefined) as TierData[];

  useEffect(() => {
    setSortedDataS(sortData(data, S));
    setSortedDataA(sortData(data, A));
    setSortedDataB(sortData(data, B));
    setSortedDataC(sortData(data, C));
    setSortedDataD(sortData(data, D));
    setSortedDataE(sortData(data, E));
    setSortedDataF(sortData(data, F));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <div className="w-full min-w-0">
      {/* ▼▼ TierTable과 동일한 '범례' 섹션 적용 ▼▼ */}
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
        <div className="ml-auto flex gap-2 items-center">
          <Tooltip
            className="bg-primary-500 text-primary-100 text-xs"
            content={
              <span>체크 시 3 동기화 후 이미지를 확인할 수 있습니다.</span>
            }
          >
            <Button
              className="min-w-20 h-7 flex gap-2 items-center justify-center bg-primary-300 px-2 md:px-4 py-0 md:py-1 font-sansLight text-xs md:text-sm text-primary-100 hover:bg-primary-300 rounded"
              placeholder={undefined}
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
        </div>
      </div>
      {/* ▲▲ 범례 섹션 끝 ▲▲ */}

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
