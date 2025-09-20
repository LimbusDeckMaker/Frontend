"use client";

import { TierData } from "@/interfaces/identity";
import { getIdentity } from "@/api/dictionaryApi";
import { IdentityOptions } from "@/interfaces/identity";

import { useEffect, useState } from "react";
import TierLine from "./TierLine";
import { Button, Tooltip, Spinner } from "@material-tailwind/react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

const TierTable = () => {
  const [sortedDataS, setSortedDataS] = useState<TierData[]>([]);
  const [sortedDataA, setSortedDataA] = useState<TierData[]>([]);
  const [sortedDataB, setSortedDataB] = useState<TierData[]>([]);
  const [isSync, setIsSync] = useState(false);
  const [data, setData] = useState<TierData[]>([]);
  const [loading, setLoading] = useState(true);

  // 데이터 가져오기

  useEffect(() => {
    // 필터링 옵션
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

  // 분류 기준
  // 여기서 id만 설정하면 티어 바꿀 수 있음

  // 새 티어 구성 (S/A/B만 사용)
  // S(필수): 약상(100), 묘파우(147), 적슈(119), 엄뫼(150), 탕루(132), 탕히스(131), 마히스(118), 츠이스(122), 절쟈(152), 엄싱(149)
  const S = [100, 147, 119, 150, 132, 131, 118, 122, 152, 149];

  // A(권장): 죽나상(120), 증돈(153), 동섕돈(139), 넬슈(98), 묘슈(141), 섕뫼(123), 흑히스(135), 흑이스(136), 가시춘마엘(148), 묘티스(140), 불그렉(138), 혈그렉(127)
  const A = [120, 153, 139, 98, 141, 123, 135, 136, 148, 140, 138, 127];

  // B(선택): 리상(137), 후파우(13), 혈돈(130), 디로쟈(61), 혈쟈=돌로쟈(128), 사쟈(146), 섕싱(75), 새벽싱(103), 어티스(53), 마티스(83), 사그렉(145)
  const B = [137, 13, 130, 61, 128, 146, 75, 103, 53, 83, 145];

  // 분류 함수
  const sortData = (data: TierData[], criteria: number[]) => {
    return criteria
      .map((id) => data.find((item) => item.id === id))
      .filter((item) => item !== undefined) as TierData[];
  };

  useEffect(() => {
    // 데이터를 분류하고 상태 업데이트
    setSortedDataS(sortData(data, S));
    setSortedDataA(sortData(data, A));
    setSortedDataB(sortData(data, B));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <div className="min-w-[480px]">
      {/* 범례 */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-start my-2 text-[19px] md:text-[16px] font-sans">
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
              className="min-w-[185px] h-[34px] flex gap-2 items-center justify-center bg-primary-300 px-2 md:px-4 py-0 md:py-1 font-sansLight text-xs md:text-sm text-primary-100 hover:bg-primary-300 rounded"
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

      {/* 하단 범례 제거 (상단으로 이동) */}
    </div>
  );
};

export default TierTable;
