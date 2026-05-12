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
import ModalLayout from "@/ui/ModalLayout";
import CardSelectSection, { SelectItem } from "./CardSelectSection";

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

const gradeImg = [
  `/assets/common/1.webp`,
  `/assets/common/2.webp`,
  `/assets/common/3.webp`,
];

const egoGradeImg: { [key: string]: string } = {
  ZAYIN: `/assets/common/ZAYIN.webp`,
  HE: `/assets/common/HE.webp`,
  TETH: `/assets/common/TETH.webp`,
  WAW: `/assets/common/WAW.webp`,
  ALEPH: `/assets/common/ALEPH.webp`,
};

export default function CardModal({
  searchData,
  idx,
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

  const [activeTab, setActiveTab] = useState<UseCase>(initialSelection.useCase);
  const [orderIndex, setOrderIndex] = useState<number | null>(
    initialSelection.orderIndex
  );

  function handleTab(tab: UseCase) {
    setActiveTab(tab);
    if (tab !== "편성") {
      setOrderIndex(null);
    }
  }

  const confirm = () => {
    if (!selectedIdentityObj) {
      toast.error("먼저 Identity를 선택해주세요");
      return;
    }
    const raw =
      selectedIdentityObj.afterZoomImage ||
      selectedIdentityObj.beforeZoomImage ||
      "";
    const imgUrl = encodeURI(raw);

    onClose(
      selectedIdentityObj.identityId,
      imgUrl,
      activeTab === null ? null : activeTab,
      activeTab === "편성" ? orderIndex : null
    );
  };

  // 기존 그대로 유지 (이름 기반 선택)
  const handleIdentitySelect = (identityName: string) => {
    const obj =
      searchData.identityListInfoDto.find(
        (i) => i.identityName === identityName
      ) || null;
    if (!obj) return;

    setSelectedIdentityObj(obj);
    onSelectionChange({
      selectedIdentity: obj,
      selectedEgos: selectedEgosObjs,
    });
  };

  // 기존 그대로 유지 (이름/등급 기반 토글)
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
      newList = selectedEgosObjs.filter((e) => e.id !== obj.id);
    } else {
      newList = selectedEgosObjs.filter((e) => e.grade !== grade);
      newList.push(obj);
    }
    setSelectedEgosObjs(newList);
    onSelectionChange({
      selectedIdentity: selectedIdentityObj,
      selectedEgos: newList,
    });
  };

  // ▼ 새 섹션 컴포넌트로 넘길 데이터 매핑
  const uniqueIdentities = Array.from(
    new Map(searchData.identityListInfoDto.map((i) => [i.identityId, i])).values()
  );
  const uniqueEgos = Array.from(
    new Map(searchData.egoListInfoDto.map((e) => [e.id, e])).values()
  );

  const identityItems: SelectItem[] = uniqueIdentities.map((identity) => ({
    key: identity.identityId,
    name: identity.identityName,
    gradeImgSrc:
      gradeImg[
        Math.min(Math.max(identity.grade - 1, 0), gradeImg.length - 1)
      ],
    selected: selectedIdentityObj?.identityId === identity.identityId,
  }));

  const egoItems: SelectItem[] = uniqueEgos.map((ego) => ({
    key: ego.id,
    name: ego.name,
    gradeImgSrc: egoGradeImg[ego.grade] ?? null,
    selected: selectedEgosObjs.some((e) => e.id === ego.id),
  }));

  // ▼ 새 섹션 컴포넌트에서의 클릭 핸들러 (id 기반으로 원래 로직 호출)
  const onSelectIdentity = (key: string | number) => {
    const found = searchData.identityListInfoDto.find(
      (i) => i.identityId === key
    );
    if (!found) return;
    // 기존 함수 재사용 (이름 기반)
    handleIdentitySelect(found.identityName);
  };

  const onSelectEgo = (key: string | number) => {
    const found = searchData.egoListInfoDto.find((e) => e.id === key);
    if (!found) return;
    // 기존 함수 재사용 (이름/등급 기반)
    handleEgoSelect(found.name, found.grade);
  };

  const baseTabBtn =
    "inline-flex items-center justify-center text-center w-[60px] h-[20px] text-xs sm:w-[75px] sm:h-[25px] sm:text-sm md:w-[90px] md:h-[30px] md:text-base rounded-lg border transition-colors duration-150";

  const selectedTabBtn =
    "bg-primary-200 text-primary-100 border-transparent cursor-default";

  const unselectedTabBtn =
    "bg-primary-450 text-primary-100 border-primary-200 hover:bg-primary-100 hover:text-primary-200";

  const tabBtnClass = (selected: boolean) =>
    `${baseTabBtn} ${selected ? selectedTabBtn : unselectedTabBtn}`;

  return (
    <ModalLayout
      isOpen={true}
      onClose={confirm}
      className="!max-w-[980px] md:!max-w-[980px]"
    >
      <ToastContainer />
      <div className="rounded-lg overflow-y-auto">
        {searchData ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-row items-center gap-2 px-2">
              <div className="bg-primary-450 rounded-full p-1 flex items-center justify-center ">
                <Image
                  src={`/assets/profile/logo/${idx + 1}.webp`}
                  alt={"Logo"}
                  className="block w-6 h-6 rounded-full"
                  width={64}
                  height={64}
                  quality={10}
                  loading="lazy"
                />
              </div>
              <div className="flex-1">
                <div className="flex gap-1 md:gap-2 justify-center">
                  <button
                    onClick={() => handleTab("편성")}
                    className={tabBtnClass(activeTab === "편성")}
                    aria-pressed={activeTab === "편성"}
                  >
                    편성
                  </button>

                  <button
                    onClick={() => handleTab("서포트")}
                    className={tabBtnClass(activeTab === "서포트")}
                    aria-pressed={activeTab === "서포트"}
                  >
                    서포트
                  </button>

                  <button
                    onClick={() => handleTab(null)}
                    className={tabBtnClass(activeTab === null)}
                    aria-pressed={activeTab === null}
                  >
                    미사용
                  </button>
                </div>
              </div>
            </div>
            {/* (인격 섹션 + E.G.O 섹션) */}
            <div className="flex flex-col sm:flex-row gap-4 px-2">
              <div className="flex flex-col flex-1 min-w-0">
                <CardSelectSection
                  label="인격"
                  items={identityItems}
                  onSelect={onSelectIdentity}
                />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <CardSelectSection
                  label="E.G.O"
                  items={egoItems}
                  onSelect={onSelectEgo}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-100" />
          </div>
        )}
      </div>
    </ModalLayout>
  );
}
