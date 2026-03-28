import Image from "next/image";

const HotfixNotice = () => {
  return (
    <div className="flex justify-center items-center w-full min-h-screen">
      <div className=" bg-primary-500 overflow-hidden shadow-lg rounded-md">
        <div className=" flex flex-row md:flex-col items-center gap-2 transition-all duration-300 my-3 px-8">
          <Image
            src="/assets/최종본.png"
            alt="점검 안내 이미지"
            width={280} // PC 화면의 기본 너비 유지 (Next.js 이미지 최적화용)
            height={100} // PC 화면의 기본 높이 유지 (Next.js 이미지 최적화용)
            className="object-contain w-[90px] h-auto md:w-[280px]" // 모바일에서 90px, PC에서 280px 너비 적용 및 높이 자동 조절
          />
          <div className="text-primary-100 text-lg md:text-3xl font-sansBold md:whitespace-nowrap p-5 w-full text-center">
            단빵숲 서버 <br className="md:hidden" /> 점검 관련 안내
          </div>
        </div>

        <p className=" font-sans font-normal text-lg text-center tracking-[0] leading-7">
          <span className="text-[#996633]">
            최근 데이터베이스 과부하로 인해
            <br />
          </span>

          <span className="font-sansBold text-[#ffd7ac]">
            서버가 다운되는 이슈
          </span>

          <span className="text-[#996633]">
            가 발생했습니다.
            <br />
            <br />
            이로 인해 문제 해결 및 서비스 개선을 위해
            <br />
          </span>

          <span className="font-sansBold text-[#ffd7ac]">
            3월까지 서버 점검을 진행
          </span>

          <span className="text-[#996633]">
            하게 되었습니다.
            <br />
            <br />
            근시일 내에 더 쾌적하고 나은 단빵숲으로 돌아오겠습니다.
            <br />
            <br />
            다시 한 번 이용에 불편을 드린 점<br />
            사과드리며, 항상 단빵숲을 사랑해주시고 이용해주셔서 감사합니다.
          </span>
        </p>
      </div>
    </div>
  );
};

export default HotfixNotice;
