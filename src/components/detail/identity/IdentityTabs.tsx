"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { getIdentityDetail } from "@/api/detailAPI";
import IdentityInfoBox from "@/components/detail/identity/IdentityInfoBox";
import IdentitySkills from "@/components/detail/identity/IdentitySkills";
import IdentityPassive from "@/components/detail/identity/IdentityPassive";
import Keyword from "@/components/detail/Keyword";
import ErrorMessage from "@/ui/ErrorMessage";
import { Tags } from "@/ui/Tags/Tags";
import { Switch } from "@/ui/Switch/Switch";
import useStore from "@/zustand/store";
import keyword_data from "@/constants/keyword.json";
import { IdentityData } from "@/interfaces/identityDetail";
import { ApiError } from "@/interfaces/apiError";

const menu = ["스킬", "패시브", "키워드"] as const;
type TabValue = (typeof menu)[number];

const IdentityTabs = () => {
  const id = useParams().id;
  const setSynchronization = useStore((state) => state.setSynchronizationState);
  const synchronization = useStore((state) => state.synchronizationState);
  const [identityData, setIdentityData] = useState<IdentityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [activeTab, setActiveTab] = useState<TabValue>("스킬");

  useEffect(() => {
    const fetchIdentityDetail = async () => {
      try {
        const data = await getIdentityDetail(Number(id));
        setIdentityData(data);
      } catch (err) {
        if (err instanceof Error) {
          setError({ message: err.message });
        } else {
          setError({ message: "An unknown error occurred" });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchIdentityDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  const keywordInfo = identityData?.keyword.some((kw: string) =>
    keyword_data.some((item) => item.name === kw && item.content)
  );

  const identitySkills = identityData
    ? [
        identityData.identitySkill1s,
        identityData.identitySkill2s,
        identityData.identitySkill3s,
        identityData.identityDefSkills,
      ]
    : [];

  return (
    <div className="w-full mb-8">
      {/* ── Hero / Header Area ── */}
      <div className="relative w-full bg-primary-500 overflow-hidden">
        {/* 캐릭터 전신 이미지 배경 */}
        {identityData && (
          <div className="relative h-[440px] lg:h-[440px]">
            {identityData.afterImage && (
              <img
                src={identityData.afterImage}
                alt={identityData.name}
                className="absolute left-0 top-0 h-full w-auto object-contain opacity-80"
                loading="eager"
              />
            )}

            {/* 등급 + 내성/스탯 영역 (우측 상단) */}
            <div className="absolute right-8 top-[160px] flex flex-col items-end gap-4">
              {/* 등급 */}
              <div className="flex gap-1">
                {Array.from({ length: identityData.grade }).map((_, i) => (
                  <img
                    key={i}
                    src={`/assets/common/${i + 1}.webp`}
                    alt={`grade ${i + 1}`}
                    className="h-[36px] w-auto"
                  />
                ))}
              </div>

              {/* 내성 */}
              <div className="flex gap-3 text-primary-100 text-pc-caption font-sans">
                {identityData.resistance.map((type, index) => {
                  const imgs = [
                    "/assets/attackType/infoAttackType/slash_small.webp",
                    "/assets/attackType/infoAttackType/pierce_small.webp",
                    "/assets/attackType/infoAttackType/blunt_small.webp",
                  ];
                  return (
                    <span
                      key={index}
                      className={`flex items-center gap-1 ${
                        type === "내성"
                          ? "text-gray-400"
                          : type === "취약"
                          ? "text-red-500"
                          : "text-primary-100"
                      }`}
                    >
                      <img
                        src={imgs[index]}
                        alt="resistance"
                        className="w-[14px] h-[14px]"
                      />
                      {type}
                    </span>
                  );
                })}
              </div>

              {/* 스탯 */}
              <div className="flex gap-3 text-primary-100 text-pc-caption font-sans">
                {[
                  { img: "/assets/status/health.webp", val: identityData.status.life },
                  { img: "/assets/status/speed.webp", val: identityData.status.speed },
                  { img: "/assets/status/deffense.webp", val: identityData.status.defend },
                ].map((s, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <img src={s.img} alt="stat" className="w-[14px] h-[14px]" />
                    {s.val}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Content Area ── */}
      <div className="bg-primary-500 lg:flex lg:gap-0">
        {/* ── Left Sidebar: InfoBox + Tabs ── */}
        <div className="flex flex-col items-center lg:items-start gap-3 lg:w-[340px] shrink-0 px-4 pt-4">
          {identityData && (
            <IdentityInfoBox
              character={identityData.character}
              name={identityData.name}
              afterProfileImage={identityData.afterProfileImage}
              affiliation={identityData.affiliation}
              grade={identityData.grade}
              season={identityData.season}
              releaseDate={identityData.releaseDate}
              obtainingMethod={identityData.obtainingMethod}
            />
          )}

          {/* LNB Tags (탭 네비게이션) */}
          <div className="flex lg:flex-col gap-1 w-full">
            {menu.map((value) => (
              <Tags
                key={value}
                label={value}
                direction="left"
                size="pc"
                selected={activeTab === value}
                onToggle={() => setActiveTab(value)}
              />
            ))}
          </div>
        </div>

        {/* ── Right Content ── */}
        <div className="flex-1 min-w-0 px-4 lg:px-10 pt-4 pb-8">
          {/* 탭 헤더 + 동기화 스위치 */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-xl md:text-4xl text-primary-100 font-sansBold">
              {activeTab}
            </span>
            {(activeTab === "스킬" || activeTab === "패시브") && (
              <Switch
                label="4동기화"
                labelSide="left"
                checked={synchronization.synchronization === 1}
                onChange={() =>
                  setSynchronization({
                    synchronization:
                      (synchronization.synchronization + 1) % 2,
                  })
                }
                size="sm"
              />
            )}
          </div>

          {/* 탭 컨텐츠 */}
          <div>
            {activeTab === "스킬" && (
              <IdentitySkills identitySkills={identitySkills} />
            )}
            {activeTab === "패시브" && identityData && (
              <IdentityPassive
                identityPassives={identityData.identityPassives}
              />
            )}
            {activeTab === "키워드" &&
              (keywordInfo && identityData ? (
                <Keyword keywords={identityData.keyword} />
              ) : (
                <div className="text-primary-200 text-center w-full my-8">
                  키워드가 없습니다.
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdentityTabs;
