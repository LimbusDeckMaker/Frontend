import {
  blue,
  etc,
  green,
  navy,
  orange,
  purple,
  red,
  yellow,
} from "@/constants/identityKeyword";
import MyIdentityCard from "./MyIdentityCard";
import { Button, Tooltip } from "@material-tailwind/react";
import { Identity } from "@/interfaces/identity";
import { useState } from "react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import sinnersData from "@/constants/sinners.json";

interface ShowIdentityProps {
  identities: Identity[];
  mine: number[];
  setIsResult: (isResult: boolean) => void;
}

const ShowIdentity = ({ identities, mine, setIsResult }: ShowIdentityProps) => {
  const [isLargeView, setIsLargeView] = useState(true);
  const [groupBySinner, setGroupBySinner] = useState(false);
  const [showOnlyThreeStar, setShowOnlyThreeStar] = useState(false);

  const myRed = red.filter((item) => mine.includes(item));
  const myOrange = orange.filter((item) => mine.includes(item));
  const myYellow = yellow.filter((item) => mine.includes(item));
  const myGreen = green.filter((item) => mine.includes(item));
  const myBlue = blue.filter((item) => mine.includes(item));
  const myNavy = navy.filter((item) => mine.includes(item));
  const myPurple = purple.filter((item) => mine.includes(item));
  const myEtc = etc.filter((item) => mine.includes(item));

  const getFilteredIdentities = (ids: number[], colorArray: number[]) => {
    let filteredIdentities = identities.filter((identity) =>
      ids.includes(identity.id)
    );

    if (showOnlyThreeStar) {
      filteredIdentities = filteredIdentities.filter(
        (identity) => identity.grade == "3"
      );
    }

    return filteredIdentities.sort((a, b) => {
      const gradeOrder: { [key: string]: number } = { "3": 1, "2": 2, "1": 3 };
      const gradeA = gradeOrder[String(a.grade)] || 4;
      const gradeB = gradeOrder[String(b.grade)] || 4;

      if (gradeA !== gradeB) {
        return gradeA - gradeB;
      }
      // Secondary sort: original order within the color array
      return colorArray.indexOf(a.id) - colorArray.indexOf(b.id);
    });
  };

  const getSinnerIdentities = (sinnerName: string) => {
    let sinnerIdentities = identities.filter(
      (identity) =>
        mine.includes(identity.id) && identity.character === sinnerName
    );

    if (showOnlyThreeStar) {
      sinnerIdentities = sinnerIdentities.filter(
        (identity) => identity.grade == "3"
      );
    }

    return sinnerIdentities.sort((a, b) => {
      const gradeOrder: { [key: string]: number } = { "3": 1, "2": 2, "1": 3 };
      const gradeA = gradeOrder[String(a.grade)] || 4;
      const gradeB = gradeOrder[String(b.grade)] || 4;
      return gradeA - gradeB;
    });
  };

  const filteredRed = getFilteredIdentities(myRed, red);
  const filteredOrange = getFilteredIdentities(myOrange, orange);
  const filteredYellow = getFilteredIdentities(myYellow, yellow);
  const filteredGreen = getFilteredIdentities(myGreen, green);
  const filteredBlue = getFilteredIdentities(myBlue, blue);
  const filteredNavy = getFilteredIdentities(myNavy, navy);
  const filteredPurple = getFilteredIdentities(myPurple, purple);
  const filteredEtc = getFilteredIdentities(myEtc, etc);

  return (
    <div>
      <p className="font-sans text-primary-200 text-xs md:text-sm mb-10 ">
        ※데스크탑 스크린샷 적용 법: F12 (개발자 모드) -&gt; Ctrl + Shift + P
        -&gt; <span className="font-bold">Capture full size screenshot</span>{" "}
        선택
        <br />
        ※갤럭시 스크린샷 적용 법: 볼륨 버튼 + 전원 버튼 동시 클릭 -&gt;{" "}
        <span className="font-bold">아래 화살표 모양 버튼 클릭</span>
        <br />
        ※아이폰 스크린샷 적용 법: 사파리 -&gt; 볼륨(홈) 버튼 + 전원 버튼 동시
        클릭 -&gt; 미리보기 선택 -&gt;{" "}
        <span className="font-bold">전체 페이지 선택</span>
        <br />
      </p>

      <div className="flex justify-end items-center md:hidden">
        <Tooltip
          content={
            <div className="w-96">
              <div className="px-4 pt-4">
                <p className="font-sansbold text-[18px] text-primary-100">
                  TIP
                </p>
              </div>

              <p className="font-body text-primary-100 text-xs md:text-sm p-4 pt-2 whitespace-pre-line">
                {`※메인이 아닌 키워드는 별도로 표기 됩니다.
※특정 키워드가 없거나, 잘 사용되지않는 인격은 기타 키워드로 분류됩니다.
※분류상 앞에 있는 인격 사용을 권장하며, 키워드별 인격 분류표에 존재하지않는 경우 추천도가 낮은 인격입니다.
※해당 이미지를 저장하여 커뮤니티에 관련한 질문을 하는 것도 도움이 됩니다.
※수감자로 볼 경우 마우스를 올리면 인격 명칭을 확인할 수 있습니다.`}
              </p>
            </div>
          }
          className="bg-primary-400"
        >
          <span className="text-primary-100 underline cursor-pointer">TIP</span>
        </Tooltip>
      </div>
      <div className="flex flex-wrap justify-end items-center mt-3 mb-6 gap-3">
        <Button
          className="min-w-[80px] flex gap-2 items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base text-primary-100 hover:bg-primary-200 rounded"
          placeholder={undefined}
          onClick={() => setShowOnlyThreeStar((cur) => !cur)}
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>3성만 보기</span>
          </p>
          {showOnlyThreeStar ? (
            <FaCheckCircle className="text-primary-100" />
          ) : (
            <FaRegCircle className="text-primary-100" />
          )}
        </Button>
        <Button
          className="min-w-[80px] flex gap-2 items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base text-primary-100 hover:bg-primary-200 rounded"
          placeholder={undefined}
          onClick={() => setGroupBySinner((cur) => !cur)}
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>수감자로 분류</span>
          </p>
          {groupBySinner ? (
            <FaCheckCircle className="text-primary-100" />
          ) : (
            <FaRegCircle className="text-primary-100" />
          )}
        </Button>
        <Button
          className="min-w-[80px] flex gap-2 items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base text-primary-100 hover:bg-primary-200 rounded"
          placeholder={undefined}
          onClick={() => setIsLargeView((cur) => !cur)}
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>크게 보기</span>
          </p>

          {isLargeView ? (
            <FaRegCircle className="text-primary-100" />
          ) : (
            <FaCheckCircle className="text-primary-100" />
          )}
        </Button>
        <Button
          onClick={() => setIsResult(false)}
          placeholder={undefined}
          className=" flex items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base  hover:bg-primary-200 rounded"
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>다시하기</span>
          </p>
        </Button>
        <div className="hidden md:block">
          <Tooltip
            content={
              <div className="w-96">
                <div className="px-4 pt-4">
                  <p className="font-sansbold text-[18px] text-primary-100">
                    TIP
                  </p>
                </div>

                <p className="font-body text-primary-100 text-xs md:text-sm p-4 pt-2 whitespace-pre-line">
                  {`※메인이 아닌 키워드는 별도로 표기 됩니다.
※특정 키워드가 없거나, 잘 사용되지않는 인격은 기타 키워드로 분류됩니다.
※분류상 앞에 있는 인격 사용을 권장하며, 키워드별 인격 분류표에 존재하지않는 경우 추천도가 낮은 인격입니다.
※해당 이미지를 저장하여 커뮤니티에 관련한 질문을 하는 것도 도움이 됩니다.
※수감자로 볼 경우 마우스를 올리면 인격 명칭을 확인할 수 있습니다.`}
                </p>
              </div>
            }
            className="bg-primary-400"
          >
            <span className="text-primary-100 underline cursor-pointer">
              TIP
            </span>
          </Tooltip>
        </div>
      </div>

      {!groupBySinner ? (
        <>
          {filteredRed.length > 0 && (
            <MyIdentityCard
              identities={filteredRed}
              title="화상"
              color="border-res-red"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredOrange.length > 0 && (
            <MyIdentityCard
              identities={filteredOrange}
              title="출혈"
              color="border-res-orange"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredYellow.length > 0 && (
            <MyIdentityCard
              identities={filteredYellow}
              title="진동"
              color="border-res-yellow"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredGreen.length > 0 && (
            <MyIdentityCard
              identities={filteredGreen}
              title="파열"
              color="border-res-green"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredBlue.length > 0 && (
            <MyIdentityCard
              identities={filteredBlue}
              title="침잠"
              color="border-res-blue"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredNavy.length > 0 && (
            <MyIdentityCard
              identities={filteredNavy}
              title="호흡"
              color="border-res-navy"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredPurple.length > 0 && (
            <MyIdentityCard
              identities={filteredPurple}
              title="충전"
              color="border-res-purple"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
          {filteredEtc.length > 0 && (
            <MyIdentityCard
              identities={filteredEtc}
              title="기타"
              color="border-black"
              isLargeView={isLargeView}
              groupingType="keyword"
              sinnerImagePosition="top-right"
            />
          )}
        </>
      ) : (
        <>
          {sinnersData.map((sinner) => {
            const sinnerIdentities = getSinnerIdentities(sinner.name);
            if (sinnerIdentities.length === 0) return null;
            return (
              <MyIdentityCard
                key={sinner.name}
                identities={sinnerIdentities}
                title={sinner.name}
                color=""
                isLargeView={isLargeView}
                groupingType="sinner"
                sinnerImagePosition="none"
              />
            );
          })}
        </>
      )}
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

export default ShowIdentity;
