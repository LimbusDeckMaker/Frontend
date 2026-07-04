import {
  BLUE,
  ETC,
  GREEN,
  NAVY,
  ORANGE,
  PURPLE,
  RED,
  YELLOW,
} from "@/constants/identityKeyword";
import MyIdentityCard from "./MyIdentityCard";
import { Button, Tooltip } from "@material-tailwind/react";
import { Identity } from "@/interfaces/identity";
import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { FaCamera, FaCheckCircle, FaRegCircle } from "react-icons/fa";
import sinnersData from "@/constants/sinners.json";

interface ShowIdentityProps {
  identities: Identity[];
  mine: number[];
  setIsResult: (isResult: boolean) => void;
}

const SCREENSHOT_CONTENT_WIDTH = 1152;
const SCREENSHOT_WINDOW_WIDTH = 1280;
const SCREENSHOT_SCALE = 2;

const ShowIdentity = ({ identities, mine, setIsResult }: ShowIdentityProps) => {
  const captureRef = useRef<HTMLDivElement | null>(null);
  const visibleResultRef = useRef<HTMLDivElement | null>(null);
  const [isLargeView, setIsLargeView] = useState(true);
  const [isGroupedBySinner, setIsGroupedBySinner] = useState(false);
  const [isThreeStarOnly, setIsThreeStarOnly] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const myRed = RED.filter((item) => mine.includes(item));
  const myOrange = ORANGE.filter((item) => mine.includes(item));
  const myYellow = YELLOW.filter((item) => mine.includes(item));
  const myGreen = GREEN.filter((item) => mine.includes(item));
  const myBlue = BLUE.filter((item) => mine.includes(item));
  const myNavy = NAVY.filter((item) => mine.includes(item));
  const myPurple = PURPLE.filter((item) => mine.includes(item));
  const myEtc = ETC.filter((item) => mine.includes(item));

  const getFilteredIdentities = (
    ids: number[],
    colorArray: readonly number[]
  ) => {
    let filteredIdentities = identities.filter((identity) =>
      ids.includes(identity.id)
    );

    if (isThreeStarOnly) {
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

    if (isThreeStarOnly) {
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

  const filteredRed = getFilteredIdentities(myRed, RED);
  const filteredOrange = getFilteredIdentities(myOrange, ORANGE);
  const filteredYellow = getFilteredIdentities(myYellow, YELLOW);
  const filteredGreen = getFilteredIdentities(myGreen, GREEN);
  const filteredBlue = getFilteredIdentities(myBlue, BLUE);
  const filteredNavy = getFilteredIdentities(myNavy, NAVY);
  const filteredPurple = getFilteredIdentities(myPurple, PURPLE);
  const filteredEtc = getFilteredIdentities(myEtc, ETC);

  const waitForImages = async (container: HTMLElement) => {
    const images = Array.from(container.querySelectorAll("img"));

    await Promise.all(
      images.map((image) => {
        image.loading = "eager";

        if (image.complete && image.naturalWidth > 0) return Promise.resolve();

        return new Promise<void>((resolve) => {
          const timeoutId = window.setTimeout(resolve, 5000);
          const finish = () => {
            window.clearTimeout(timeoutId);
            resolve();
          };

          image.onload = finish;
          image.onerror = finish;
        });
      })
    );
  };

  const downloadScreenshot = async () => {
    if (!captureRef.current) return;

    setIsCapturing(true);

    try {
      captureRef.current.style.width = `${SCREENSHOT_CONTENT_WIDTH}px`;

      await document.fonts?.ready;
      await waitForImages(captureRef.current);

      const canvas = await html2canvas(captureRef.current, {
        allowTaint: false,
        backgroundColor: "#170C0A",
        imageTimeout: 15000,
        logging: false,
        scale: SCREENSHOT_SCALE,
        useCORS: true,
        windowWidth: SCREENSHOT_WINDOW_WIDTH,
      });

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/png");
      });

      if (!blob) {
        throw new Error("이미지 생성에 실패했습니다.");
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `limbus-deck-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("스크린샷 저장 실패:", error);
      alert("스크린샷 저장에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsCapturing(false);
    }
  };

  const renderIdentitySections = (
    sectionIsLargeView: boolean,
    captureMode = false
  ) =>
    !isGroupedBySinner ? (
      <>
        {filteredRed.length > 0 && (
          <MyIdentityCard
            identities={filteredRed}
            title="화상"
            color="border-res-red"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredOrange.length > 0 && (
          <MyIdentityCard
            identities={filteredOrange}
            title="출혈"
            color="border-res-orange"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredYellow.length > 0 && (
          <MyIdentityCard
            identities={filteredYellow}
            title="진동"
            color="border-res-yellow"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredGreen.length > 0 && (
          <MyIdentityCard
            identities={filteredGreen}
            title="파열"
            color="border-res-green"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredBlue.length > 0 && (
          <MyIdentityCard
            identities={filteredBlue}
            title="침잠"
            color="border-res-blue"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredNavy.length > 0 && (
          <MyIdentityCard
            identities={filteredNavy}
            title="호흡"
            color="border-res-navy"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredPurple.length > 0 && (
          <MyIdentityCard
            identities={filteredPurple}
            title="충전"
            color="border-res-purple"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
          />
        )}
        {filteredEtc.length > 0 && (
          <MyIdentityCard
            identities={filteredEtc}
            title="기타"
            color="border-black"
            isLargeView={sectionIsLargeView}
            groupingType="keyword"
            sinnerImagePosition="top-right"
            captureMode={captureMode}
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
              isLargeView={sectionIsLargeView}
              groupingType="sinner"
              sinnerImagePosition="none"
              captureMode={captureMode}
            />
          );
        })}
      </>
    );

  return (
    <div>
      <p className="mb-10 mt-2 font-sans text-xs text-primary-200 md:text-sm">
        ※스크린샷 버튼을 통해 현재 분류 결과를 이미지로 저장합니다.
      </p>

      <div className="flex items-center justify-end md:hidden">
        <Tooltip
          content={
            <div className="w-96">
              <div className="px-4 pt-4">
                <p className="font-sansbold text-[18px] text-primary-100">
                  TIP
                </p>
              </div>

              <p className="whitespace-pre-line p-4 pt-2 font-body text-xs text-primary-100 md:text-sm">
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
          <span className="cursor-pointer text-primary-100 underline">TIP</span>
        </Tooltip>
      </div>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-end gap-3">
        <Button
          className="flex min-w-[80px] items-center justify-center gap-2 rounded bg-primary-200 px-1 py-1 font-sansLight text-sm text-primary-100 hover:bg-primary-300 disabled:opacity-60 md:px-2 md:text-base"
          placeholder={undefined}
          disabled={isCapturing}
          onClick={downloadScreenshot}
        >
          <FaCamera className="text-primary-100" />
          <p className="text-center font-sansLight text-sm text-primary-100">
            <span>{isCapturing ? "저장 중" : "스크린샷"}</span>
          </p>
        </Button>
        <Button
          className="flex min-w-[80px] items-center justify-center gap-2 rounded bg-primary-300 px-1 py-1 font-sansLight text-sm text-primary-100 hover:bg-primary-200 md:px-2 md:text-base"
          placeholder={undefined}
          onClick={() => setIsThreeStarOnly((cur) => !cur)}
        >
          <p className="text-center font-sansLight text-sm text-primary-100">
            <span>3성만 보기</span>
          </p>
          {isThreeStarOnly ? (
            <FaCheckCircle className="text-primary-100" />
          ) : (
            <FaRegCircle className="text-primary-100" />
          )}
        </Button>
        <Button
          className="flex min-w-[80px] items-center justify-center gap-2 rounded bg-primary-300 px-1 py-1 font-sansLight text-sm text-primary-100 hover:bg-primary-200 md:px-2 md:text-base"
          placeholder={undefined}
          onClick={() => setIsGroupedBySinner((cur) => !cur)}
        >
          <p className="text-center font-sansLight text-sm text-primary-100">
            <span>수감자로 분류</span>
          </p>
          {isGroupedBySinner ? (
            <FaCheckCircle className="text-primary-100" />
          ) : (
            <FaRegCircle className="text-primary-100" />
          )}
        </Button>
        <Button
          className="flex min-w-[80px] items-center justify-center gap-2 rounded bg-primary-300 px-1 py-1 font-sansLight text-sm text-primary-100 hover:bg-primary-200 md:px-2 md:text-base"
          placeholder={undefined}
          onClick={() => setIsLargeView((cur) => !cur)}
        >
          <p className="text-center font-sansLight text-sm text-primary-100">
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
          className="flex items-center justify-center rounded bg-primary-300 px-1 py-1 font-sansLight text-sm hover:bg-primary-200 md:px-2 md:text-base"
        >
          <p className="text-center font-sansLight text-sm text-primary-100">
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

                <p className="whitespace-pre-line p-4 pt-2 font-body text-xs text-primary-100 md:text-sm">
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
            <span className="cursor-pointer text-primary-100 underline">
              TIP
            </span>
          </Tooltip>
        </div>
      </div>

      <div ref={visibleResultRef} className="bg-primary-500 p-1">
        {renderIdentitySections(isLargeView)}
      </div>
      <div
        ref={captureRef}
        className="pointer-events-none fixed left-[-10000px] top-0 bg-primary-500 p-1"
        style={{ width: SCREENSHOT_CONTENT_WIDTH }}
        aria-hidden="true"
      >
        {renderIdentitySections(false, true)}
      </div>
      <div className="mb-2 mr-2 mt-4 text-right">
        <span
          className="cursor-pointer text-primary-300 underline"
          onClick={() => window.scrollTo(0, 0)}
        >
          맨 위로
        </span>
      </div>
    </div>
  );
};

export default ShowIdentity;
