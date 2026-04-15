import Image from "next/image";
import { FaThumbsUp } from "react-icons/fa";

export const AdminCard = () => {
  return (
    <div className="relative w-[842px] h-[200px] rounded-[5px] overflow-hidden bg-primary-450 ">
      {/* 배경 그라데이션 */}
      <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(90deg,rgba(58,39,22,1)_0%,rgba(58,39,22,0)_100%)]" />

      {/* 설명 텍스트 */}
      <p className="absolute top-[81px] left-5 w-[705px] font-roboto font-light text-white text-base tracking-[0] leading-[19px]">
        신고목록: 차단 전 리스트,&nbsp;&nbsp;차단목록: 차단 후 리스트
        <br />
        필터 / 신고수: 숫자 오름&내림,&nbsp;&nbsp;등록순: 게시글
        등록순(우측하단표기),&nbsp;&nbsp;차단순: 운영자가 차단한 순서
        <br />
        게시글 위치: 디폴트=전 게시글 통합. Select 시 해당 페이지 내 게시글만
        표기(엑셀 필터 기능처럼)
      </p>

      {/* 날짜 */}
      <div className="absolute top-[148px] left-[725px] h-[22px] flex items-center justify-center font-roboto font-medium text-primary-300 text-[19px] text-center tracking-[0] leading-[22px] whitespace-nowrap">
        2072.12.38
      </div>

      {/* 추천 수 영역 */}
      <div className="absolute top-[30px] left-[749px] w-[75px] h-8 flex items-center gap-2.5">
        <div className="flex items-center justify-center mt-2 w-[33px] h-[22px] font-roboto font-bold text-primary-200 text-[19px] text-center tracking-[0] leading-[22px] whitespace-nowrap">
          365
        </div>
        <FaThumbsUp className="w-[30px] h-[32px] text-primary-200" />
      </div>

      {/* 프로필 이미지 & 차단/신고 뱃지 */}
      <div className="absolute top-[30px] left-5 w-[167px] h-9 flex items-center gap-[15px]">
        <Image
          className="w-9 h-9 object-cover rounded-full"
          alt="Profile image"
          src="/assets/profile/돈키호테.webp"
          width={36}
          height={36}
        />

        <div className="w-[35px] text-[#8a3126] flex items-center mt-2 h-[22px] font-roboto font-bold text-[19px] tracking-[0] leading-[22px] whitespace-nowrap">
          차단
        </div>

        <div className="w-[62px] text-primary-300 flex items-center mt-2 h-[22px] font-roboto font-bold text-[19px] tracking-[0] leading-[22px] whitespace-nowrap">
          신고 23
        </div>
      </div>
    </div>
  );
};
