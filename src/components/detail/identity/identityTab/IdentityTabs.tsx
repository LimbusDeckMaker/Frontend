"use client";

import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
  Spinner,
} from "@material-tailwind/react";
import { useParams } from "next/navigation";
import SyncButton from "./syncButton";
import { useState, useEffect } from "react";
import { getIdentityDetail } from "@/api/detailAPI";
import IdentityInfoBox from "@/components/detail/identity/IdentityBox/IdentityInfoBox";
import IdentitySkills from "@/components/detail/identity/IdentitySkills";
import IdentityPassive from "@/components/detail/identity/IdentityPassive";
import Keyword from "@/components/detail/Keyword";
// import DetailImage from "@/components/detail/DetailImage";
import ErrorMessage from "@/ui/ErrorMessage";
import keyword_data from "@/constants/keyword.json";
import { IdentityData } from "@/interfaces/identityDetail";
import { ApiError } from "@/interfaces/apiError";

const IdentityTabs = () => {
  const id = useParams().id;
  const [identityData, setIdentityData] = useState<IdentityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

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
        <Spinner className="w-8 h-8 text-primary-200" />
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
    <div className="mb-8 w-5xl">
      <Tabs value="스킬" orientation="horizontal" className="flex flex-col w-full">
        <div className="flex flex-col lg:items-start items-center gap-2 mt-4 min-w-96">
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
              resistance={identityData.resistance}
              status={identityData.status}
            />
          )}
        </div>
        <TabsBody
          placeholder={"TabsBody"}
          className="w-full min-w-0 flex-1 "
          animate={{
            initial: { y: 0, x: 0 },
            mount: { y: 0, x: 0 },
            unmount: { y: 50, x: 0 },
          }}
        >

          {menu.map((value) => (
            <TabPanel
              key={value}
              value={value}
              className="text-white font-bold p-0 w-full min-w-0 flex flex-col gap-0"
            >
              <div className="w-full flex flex-col lg:flex-col-reverse">
                <div className="w-full mt-1">
                  <TabsHeader
                    className="bg-primary-500 bg-opacity-100 mb-4"
                    placeholder={"TabsHeader"}
                    indicatorProps={{
                      className: "bg-primary-300 shadow-none mx-1",
                    }}
                  >
                    {menu.map((value) => (
                      <Tab
                        key={value}
                        value={value}
                        placeholder={"Tab"}
                        className="text-primary-100 mt-1 font-bold md:text-xl text-base p-0 md:p-1"
                      >
                        {value}
                      </Tab>
                    ))}
                  </TabsHeader>
                </div>
                <div className="flex justify-end w-full min-w-0">
                  {(value === "스킬" || value === "패시브") && <SyncButton />}
                </div>
              </div>
              <div className="">
                {value === "스킬" && (
                  <IdentitySkills identitySkills={identitySkills} />
                )}
                {value === "패시브" && identityData && (
                  <IdentityPassive
                    identityPassives={identityData.identityPassives}
                  />
                )}
                {value === "키워드" &&
                  (keywordInfo && identityData ? (
                    <Keyword keywords={identityData.keyword} />
                  ) : (
                    <div className="text-primary-200 text-center w-full my-8">
                      키워드가 없습니다.
                    </div>
                  ))}
                {/* {value === "이미지" && (
                  <DetailImage
                    type="identity"
                    beforeImage={data.beforeImage}
                    afterImage={data.afterImage}
                  />
                )} */}
              </div>
            </TabPanel>
          ))}
        </TabsBody>
      </Tabs>
    </div>
  );
};

const menu = ["스킬", "패시브", "키워드", "인격사용법", "유저평가"];

export default IdentityTabs;
