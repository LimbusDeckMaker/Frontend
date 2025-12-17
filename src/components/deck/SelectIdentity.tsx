import { Button } from "@material-tailwind/react";
import { useState, useEffect } from "react";
import { Identity } from "@/interfaces/identity";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import SinnerTypeSection from "./SinnerTypeSection"; // Import the new component

interface Props {
  identities: Identity[];
  setMine: (mine: number[]) => void;
  setIsResult: (isResult: boolean) => void;
  initialSelected?: number[];
}

const SelectIdentity = ({
  identities,
  setMine,
  setIsResult,
  initialSelected = [],
}: Props) => {
  const [myList, setMyList] = useState<number[]>(initialSelected);
  const [isSelect, setIsSelect] = useState(
    initialSelected.length > 0 && initialSelected.length === identities.length
  );
  const sinners = [
    "이상",
    "파우스트",
    "돈키호테",
    "료슈",
    "뫼르소",
    "홍루",
    "히스클리프",
    "이스마엘",
    "로쟈",
    "싱클레어",
    "오티스",
    "그레고르",
  ];

  const handleSelect = (identity: Identity) => {
    setMyList((prev) => {
      if (prev.includes(identity.id)) {
        return prev.filter((id) => id !== identity.id); // 이미 존재하면 제거
      } else {
        return [...prev, identity.id]; // 존재하지 않으면 추가
      }
    });
  };

  // initialSelected가 바뀌면 myList 갱신
  useEffect(() => {
    setMyList(initialSelected);
  }, [initialSelected]);

  // initialSelected/identities 변경 시 '일괄 선택' 버튼 상태 갱신
  useEffect(() => {
    setIsSelect(
      initialSelected.length > 0 && initialSelected.length === identities.length
    );
  }, [initialSelected, identities]);

  const handleSelectAll = () => {
    if (isSelect) {
      setMyList([]);
    } else {
      setMyList(identities.map((identity) => identity.id));
    }
    setIsSelect(!isSelect);
  };

  const handleSinnerAll = (sinner: string) => {
    const sinnerIdentities = identities.filter(
      (identity) => identity.character === sinner
    );
    const sinnerIdentityIds = sinnerIdentities.map((identity) => identity.id);

    const isAllSelected = sinnerIdentityIds.every((id) => myList.includes(id));

    if (isAllSelected) {
      setMyList((prev) => prev.filter((id) => !sinnerIdentityIds.includes(id)));
    } else {
      setMyList((prev) => [
        ...prev,
        ...sinnerIdentityIds.filter((id) => !prev.includes(id)),
      ]);
    }
  };

  const handleSave = () => {
    // 1) 로컬스토리지에 영구 저장
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedIdentities", JSON.stringify(myList));
    }
    // 2) 기존 로직: 상위로 상태 전달
    setMine(myList);
    setIsResult(true);
    window.scrollTo(0, 0);
  };

  return (
    <div>
      <p className="font-sans text-primary-200 text-xs md:text-sm mb-10 ">
        <span>
          ※일괄선택을 통해 인격을 한 번에 선택하고, 저장하기 버튼을 통해
          보유하고 있는 인격을 모아볼 수 있습니다.
        </span>
        <br />

        <span>※취소는 개별 취소만 가능합니다.</span>
      </p>

      <div className="flex justify-end mt-4 mb-6 gap-3">
        <Button
          onClick={handleSave}
          placeholder={undefined}
          className=" flex items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base  hover:bg-primary-200 rounded"
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>저장</span>
          </p>
        </Button>
        <Button
          className="min-w-[80px] flex gap-2 items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base text-primary-100 hover:bg-primary-200 rounded"
          placeholder={undefined}
          onClick={handleSelectAll}
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>모든인격 선택</span>
          </p>

          {isSelect ? (
            <FaCheckCircle className="text-primary-200" />
          ) : (
            <FaRegCircle className="text-primary-200" />
          )}
        </Button>
      </div>

      {sinners.map((sinnerType) => (
        <SinnerTypeSection
          key={sinnerType}
          sinnerType={sinnerType}
          identities={identities}
          myList={myList}
          handleSelect={handleSelect}
          handleSinnerAll={handleSinnerAll}
        />
      ))}
      <div className="text-right mt-4 mb-2 mr-2">
        <span
          className="text-primary-300 underline cursor-pointer"
          onClick={() => window.scrollTo(0, 0)}
        >
          맨 위로
        </span>
      </div>
    </div>
  );
};

export default SelectIdentity;
