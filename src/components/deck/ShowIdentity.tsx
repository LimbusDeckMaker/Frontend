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
import { FaExpand, FaCompress } from "react-icons/fa";

interface ShowIdentityProps {
  identities: Identity[];
  mine: number[];
  setIsResult: (isResult: boolean) => void;
}

const ShowIdentity = ({ identities, mine, setIsResult }: ShowIdentityProps) => {
  const [isLargeView, setIsLargeView] = useState(false);
  const myRed = red.filter((item) => mine.includes(item));
  const myOrange = orange.filter((item) => mine.includes(item));
  const myYellow = yellow.filter((item) => mine.includes(item));
  const myGreen = green.filter((item) => mine.includes(item));
  const myBlue = blue.filter((item) => mine.includes(item));
  const myNavy = navy.filter((item) => mine.includes(item));
  const myPurple = purple.filter((item) => mine.includes(item));
  const myEtc = etc.filter((item) => mine.includes(item));

  const getFilteredIdentities = (ids: number[], colorArray: number[]) => {
    const filteredIdentities = identities.filter((identity) =>
      ids.includes(identity.id)
    );

    return filteredIdentities.sort(
      (a, b) => colorArray.indexOf(a.id) - colorArray.indexOf(b.id)
    );
  };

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
      <div className="flex justify-end items-center">
        <Tooltip
          content={
            <div className="w-96">
              <p className="font-body text-white text-xs md:text-sm p-4">
                - 순서가 앞일수록 내 덱에서 상대적으로 추천하는 인격이에요.
                <br /> -{" "}
                <a href="/keyword" className="italic text-blue-400">
                  키워드별 인격 메뉴
                </a>
                와 함께 이용해보세요. 해당 메뉴에 없으면서 아래에 표시되는
                인격은 <span className="underline">추천 멤버는 아니지만</span>{" "}
                인격이 모자란 경우 임시로 쓸 만하다는 뜻이에요.
                <br /> - 인격이 많아서 고민되는 경우는 이미지 캡처 후 커뮤니티에
                물어보세요. 전체 사진을 첨부하여 진로상담을 요청해도 좋아요.
                요청 시에는 현재 어디까지 진행했는지, 하고싶은게 뭔지
                알려주세요.
              </p>
            </div>
          }
          className="bg-primary-500"
        >
          <span className="text-primary-100 underline cursor-pointer">TIP</span>
        </Tooltip>
      </div>
      <div className="flex justify-end items-center mt-3 mb-6 gap-3">
        <Button
          className="min-w-[80px] flex gap-2 items-center justify-center bg-primary-300 px-1 md:px-2 py-1 font-sansLight text-sm md:text-base text-primary-100 hover:bg-primary-200 rounded"
          placeholder={undefined}
          onClick={() => setIsLargeView((cur) => !cur)}
        >
          <p className="font-sansLight text-primary-100 text-sm text-center">
            <span>크게 보기</span>
          </p>

          {isLargeView ? (
            <FaCompress className="text-primary-200" />
          ) : (
            <FaExpand className="text-primary-200" />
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
      </div>
      {myRed.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myRed, red)}
          title="화상"
          color="border-res-red"
          isLargeView={isLargeView}
        />
      )}
      {myOrange.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myOrange, orange)}
          title="출혈"
          color="border-res-orange"
          isLargeView={isLargeView}
        />
      )}
      {myYellow.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myYellow, yellow)}
          title="진동"
          color="border-res-yellow"
          isLargeView={isLargeView}
        />
      )}
      {myGreen.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myGreen, green)}
          title="파열"
          color="border-res-green"
          isLargeView={isLargeView}
        />
      )}
      {myBlue.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myBlue, blue)}
          title="침잠"
          color="border-res-blue"
          isLargeView={isLargeView}
        />
      )}
      {myNavy.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myNavy, navy)}
          title="호흡"
          color="border-res-navy"
          isLargeView={isLargeView}
        />
      )}
      {myPurple.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myPurple, purple)}
          title="충전"
          color="border-res-purple"
          isLargeView={isLargeView}
        />
      )}
      {myEtc.length !== 0 && (
        <MyIdentityCard
          identities={getFilteredIdentities(myEtc, etc)}
          title="기타"
          color="border-black"
          isLargeView={isLargeView}
        />
      )}
    </div>
  );
};

export default ShowIdentity;
