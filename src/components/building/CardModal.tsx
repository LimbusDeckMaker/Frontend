"use client";

import { useState } from "react";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  SearchResponse,
  IdentityListInfoDto,
  EgoInfoDto,
} from "@/interfaces/search";

// UseCase에 "사용X"를 포함하도록 타입 확장
export type UseCase = "편성" | "서포트" | null;
export interface SelectionData {
  selectedIdentity: IdentityListInfoDto | null;
  selectedEgos: EgoInfoDto[];
  useCase: UseCase;
  orderIndex: number | null;
}

interface CardModalProps {
  searchData: SearchResponse;
  idx: number;
  onClose: (
    identityId: number,
    imgUrl: string,
    useCase: "편성" | "서포트" | null,
    orderIndex: number | null
  ) => void;
  onSelectionChange: (data: {
    selectedIdentity: IdentityListInfoDto | null;
    selectedEgos: EgoInfoDto[];
  }) => void;
  initialSelection?: SelectionData;
}

// grade → 이미지 맵핑
const gradeImg = [
  `/assets/common/1.webp`,
  `/assets/common/2.webp`,
  `/assets/common/3.webp`,
];

// ego grade → 이미지 맵핑
const egoGradeImg: { [key: string]: string } = {
  ZAYIN: `/assets/common/ZAYIN.webp`,
  HE: `/assets/common/HE.webp`,
  TETH: `/assets/common/TETH.webp`,
  WAW: `/assets/common/WAW.webp`,
  ALEPH: `/assets/common/ALEPH.webp`,
};

export default function CardModal({
  searchData,
  onClose,
  onSelectionChange,
  initialSelection = {
    selectedIdentity: null,
    selectedEgos: [],
    useCase: "편성",
    orderIndex: null,
  },
}: CardModalProps) {
  const [selectedIdentityObj, setSelectedIdentityObj] =
    useState<IdentityListInfoDto | null>(initialSelection.selectedIdentity);
  const [selectedEgosObjs, setSelectedEgosObjs] = useState<EgoInfoDto[]>(
    initialSelection.selectedEgos
  );

  // activeTab 타입에 "사용X" 포함
  const [activeTab, setActiveTab] = useState<UseCase>(initialSelection.useCase);
  const [orderIndex, setOrderIndex] = useState<number | null>(
    initialSelection.orderIndex
  );

  // handleTab 시 "사용X"도 허용
  function handleTab(tab: UseCase) {
    setActiveTab(tab);
    if (tab !== "편성") {
      setOrderIndex(null);
    }
  }

  const handleBackgroundClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (e.target === e.currentTarget) confirm();
  };
  const confirm = () => {
    if (!selectedIdentityObj) {
      toast.error("먼저 Identity를 선택해주세요");
      return;
    }
    // if (activeTab === "편성" && orderIndex == null) {
    //   toast.error("편성순서를 선택해주세요");
    //   return;
    // }
    const raw =
      selectedIdentityObj.afterZoomImage ||
      selectedIdentityObj.beforeZoomImage ||
      "";
    const imgUrl = encodeURI(raw);

    // "사용X" 선택 시 useCase와 orderIndex에 null 전달
    onClose(
      selectedIdentityObj.identityId,
      imgUrl,
      activeTab === null ? null : activeTab,
      activeTab === "편성" ? orderIndex : null
    );
  };

  const handleIdentitySelect = (identityName: string) => {
    const obj =
      searchData.identityListInfoDto.find(
        (i) => i.identityName === identityName
      ) || null;
    const newSelection =
      selectedIdentityObj?.identityName === identityName ? null : obj;
    setSelectedIdentityObj(newSelection);
    onSelectionChange({
      selectedIdentity: newSelection,
      selectedEgos: selectedEgosObjs,
    });
  };

  const handleEgoSelect = (egoName: string, grade: number | string) => {
    const obj = searchData.egoListInfoDto.find(
      (e) => e.name === egoName && e.grade === grade
    );
    if (!obj) return;
    const exists = selectedEgosObjs.some((e) => e.id === obj.id);
    if (exists && grade === "ZAYIN") {
      const zayinCount = selectedEgosObjs.filter(
        (e) => e.grade === "ZAYIN"
      ).length;
      if (zayinCount <= 1) {
        toast.error("ZAYIN 등급 에고는 최소 하나 선택해야 합니다!");
        return;
      }
    }

    let newList;
    if (exists) {
      // 이미 선택된 항목 클릭 시 해제
      newList = selectedEgosObjs.filter((e) => e.id !== obj.id);
    } else {
      // 다른 동일 grade가 있으면 그걸 제거하고 새로 추가
      newList = selectedEgosObjs.filter((e) => e.grade !== grade);
      newList.push(obj);
    }
    setSelectedEgosObjs(newList);
    onSelectionChange({
      selectedIdentity: selectedIdentityObj,
      selectedEgos: newList,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-500 bg-opacity-50"
      onClick={handleBackgroundClick}
    >
      <ToastContainer />
      <div className="bg-transparent p-2 rounded-lg w-11/12 max-w-md max-h-screen overflow-y-auto shadow-lg ">
        {searchData ? (
          <div className="bg-primary-450 border-2 border-primary-400">
            <div className="flex justify-end px-2">
              <button
                onClick={confirm}
                className="text-gray-600 hover:text-gray-800 text-2xl font-bold"
              >
                &times;
              </button>
            </div>
            <div className=" text-white">
              {/* 상단 탭 네비게이션 */}
              <div className="flex gap-1 md:gap-2 mb-4 justify-start px-2">
                <button
                  onClick={() => handleTab("편성")}
                  className={`w-[60px] h-[20px] text-xs md:w-[76px] md:h-[25px] md:text-sm rounded-lg font-medium bg-yellow-400 text-primary-200 border-2 ${
                    activeTab === "편성"
                      ? "bg-yellow-600"
                      : "border-transparent"
                  }`}
                >
                  편성
                </button>
                <button
                  onClick={() => handleTab("서포트")}
                  className={`w-[60px] h-[20px] text-xs md:w-[76px] md:h-[25px] md:text-sm rounded-lg font-medium bg-red-600 text-white border-2 ${
                    activeTab === "서포트" ? "bg-red-900" : "border-transparent"
                  }`}
                >
                  서포트
                </button>
                <button
                  onClick={() => handleTab(null)}
                  className={`w-[60px] h-[20px] text-xs md:w-[76px] md:h-[25px] md:text-sm rounded-lg font-medium bg-gray-400 text-white border-2 ${
                    activeTab === null ? "bg-gray-900" : "border-transparent"
                  }`}
                >
                  사용X
                </button>
                {/* {activeTab === "편성" && (
                  <div className="ml-auto w-[120px] md:w-[150px]">
                    <select
                      className="bg-primary-400 text-xs md:text-sm py-1 px-2 rounded"
                      value={orderIndex ?? ""}
                      onChange={(e) =>
                        setOrderIndex(e.target.value ? +e.target.value : null)
                      }
                    >
                      <option value="">편성순서</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                )} */}
              </div>
            </div>

            {/* 인격 섹션 */}
            <div className="bg-primary-400 text-white ml-1 w-[110px] h-[30px] md:w-[80px] md:h-[20px] text-xs md:text-sm text-center rounded flex items-center justify-center">
              인격
            </div>

            <div className=" p-3 rounded-b-lg max-h-[25vh] overflow-y-auto">
              <ul className="space-y-0">
                {searchData.identityListInfoDto.map((identity) => {
                  const imgSrc =
                    gradeImg[
                      Math.min(
                        Math.max(identity.grade - 1, 0),
                        gradeImg.length - 1
                      )
                    ];
                  return (
                    <li
                      key={identity.identityId}
                      className="flex items-center justify-between  cursor-pointer"
                      onClick={() =>
                        handleIdentitySelect(identity.identityName)
                      }
                    >
                      <div className="w-[80px] md:w-[100px] h-auto mr-3 flex justify-center">
                        <Image
                          src={imgSrc}
                          alt={`Grade ${identity.grade}`}
                          className="h-[25px] md:h-[35px] w-auto"
                          width={100}
                          height={35}
                          quality={10}
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-1 items-center justify-center bg-primary-450 text-primary-100 border border-primary-200">
                        <span className="text-xs md:text-sm">
                          {identity.identityName}
                        </span>
                      </div>
                      <div
                        className={`w-[20px] md:w-[24px] h-[20px] md:h-[24px] rounded-full border-2 ml-2 flex items-center justify-center ${
                          selectedIdentityObj?.identityName ===
                          identity.identityName
                            ? "border-primary-200 bg-primary-200"
                            : "border-primary-200"
                        }`}
                      >
                        {selectedIdentityObj?.identityName ===
                          identity.identityName && (
                          <svg
                            className="w-3 h-3 text-black"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* E.G.O 섹션 */}
            <div className="bg-primary-400 text-white ml-3 w-[110px] h-[30px] md:w-[80px] md:h-[20px] text-xs md:text-sm  text-center rounded flex items-center justify-center">
              E.G.O
            </div>

            <div className=" p-3 rounded-b-lg max-h-[25vh] overflow-y-auto">
              <ul className="space-y-0">
                {searchData.egoListInfoDto.map((ego) => {
                  const egoImgSrc = egoGradeImg[ego.grade];
                  return (
                    <li
                      key={ego.id}
                      className="flex items-center justify-between  cursor-pointer"
                      onClick={() => handleEgoSelect(ego.name, ego.grade)}
                    >
                      <div className="w-[80px] md:w-[100px] h-auto mr-3 flex justify-center">
                        {egoImgSrc && (
                          <Image
                            src={egoImgSrc}
                            alt={`EGO Grade ${ego.grade}`}
                            className="h-[25px] md:h-[35px] w-auto"
                            width={100}
                            height={35}
                            quality={10}
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 items-center justify-center bg-primary-450 text-primary-100 border border-primary-200">
                        <span className="text-xs md:text-sm">{ego.name}</span>
                      </div>
                      <div
                        className={`w-[20px] md:w-[24px] h-[20px] md:h-[24px] rounded-full border-2 ml-2 flex items-center justify-center ${
                          selectedEgosObjs.some((e) => e.id === ego.id)
                            ? "border-primary-200 bg-primary-200"
                            : "border-primary-200"
                        }`}
                      >
                        {selectedEgosObjs.some((e) => e.id === ego.id) && (
                          <svg
                            className="w-3 h-3 text-black"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-100"></div>
          </div>
        )}
      </div>
    </div>
  );
}
