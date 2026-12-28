"use client";

import React, { useState } from "react";

import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Typography,
} from "@material-tailwind/react";

const PrivacyPolicy = () => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(!open);

  return (
    <>
      <Typography
        variant="small"
        className="p-1 font-light text-xs md:text-sm text-primary-100 cursor-pointer"
        onClick={handleOpen}
        placeholder=""
      >
        policy
      </Typography>
      <Dialog
        open={open}
        handler={handleOpen}
        placeholder=""
        className="bg-primary-450"
      >
        <DialogHeader placeholder="" className="text-primary-100">
          단테의 빵과 수프 이용약관 및 개인정보처리방침
        </DialogHeader>
        <DialogBody
          placeholder=""
          className="bg-primary-450 overflow-y-auto h-96"
        >
          <div className="text-primary-100">
            <p className="text-lg font-bold">시행일: 2024년 7월 17일</p>
            <br />
            <p>
              단테의 빵과 수프(이하 &quot;사이트&quot;)는 림버스컴퍼니 및 관련
              게임 콘텐츠를 다루는 팬 사이트입니다. 본 사이트는 Project Moon의
              공식 사이트가 아닌 팬이 운영하는 비공식 사이트임을 명시합니다.
              사이트를 이용하시면 아래 약관에 동의하신 것으로 간주합니다.
            </p>
            <br />

            <p className="text-lg font-bold">1. 저작권 및 면책 고지</p>
            <br />
            <p className="font-bold">1.1. 게임 관련 콘텐츠:</p>
            <p>
              림버스컴퍼니(Limbus Company) 및 관련 게임의 캐릭터, 이미지,
              텍스트, 로고 등 모든 저작물의 권리는 Project Moon에 있습니다.
              본 사이트는 팬 활동 목적으로 운영되며, 영리를 추구하지 않습니다.
            </p>
            <br />
            <p className="font-bold">1.2. 비공식 사이트 고지:</p>
            <p>
              본 사이트는 Project Moon의 공식 파트너 혹은 관계사가 아닙니다.
              사이트 내 정보의 정확성에 대해 공식적인 보증을 드리기 어려우며,
              게임 관련 공식 정보는 반드시 Project Moon 공식 채널을 통해
              확인하시기 바랍니다.
            </p>
            <br />

            <p className="text-lg font-bold">2. 수집하는 정보</p>
            <br />
            <p className="font-bold">2.1. 자동 수집 정보:</p>
            <p>사이트 이용 과정에서 아래 정보가 자동으로 수집될 수 있습니다:</p>
            <ul className="list-disc ml-5">
              <li>IP 주소, 브라우저 종류 및 버전, 운영체제</li>
              <li>방문 페이지, 체류 시간, 유입 경로 (Google Analytics)</li>
              <li>
                도감에서 입력한 검색어, 필터 선택·버튼 클릭 등 화면 이용 기록
                (Google Analytics)
              </li>
              <li>광고 노출 및 클릭 데이터 (Google AdSense)</li>
            </ul>
            <p>
              검색어와 화면 이용 기록은 서비스 이용 분석을 위해 수집되므로,
              검색창에는 개인정보를 입력하지 말아 주세요.
            </p>
            <br />
            <p className="font-bold">2.2. 디스코드 로그인 시 수집 정보:</p>
            <p>
              디스코드 OAuth 로그인을 이용하는 경우 아래 정보가 수집됩니다:
            </p>
            <ul className="list-disc ml-5">
              <li>디스코드 사용자 ID</li>
              <li>닉네임</li>
              <li>프로필 이미지</li>
            </ul>
            <p>
              해당 정보는 로그인 인증 및 댓글 작성자 식별 목적으로만 사용되며,
              디스코드 이외의 용도로 활용되지 않습니다.
            </p>
            <br />
            <p className="font-bold">2.3. 댓글 작성 시 수집 정보:</p>
            <p>로그인 후 댓글을 작성하는 경우 아래 정보가 저장됩니다:</p>
            <ul className="list-disc ml-5">
              <li>댓글 내용</li>
              <li>작성 일시</li>
              <li>작성자 디스코드 사용자 ID (식별용)</li>
            </ul>
            <br />

            <p className="text-lg font-bold">3. 정보의 이용 목적</p>
            <br />
            <p>수집된 정보는 다음 목적으로 이용됩니다:</p>
            <ul className="list-disc ml-5">
              <li>사이트 이용 현황 분석 및 서비스 개선</li>
              <li>로그인 인증 및 사용자 식별</li>
              <li>댓글 서비스 운영</li>
              <li>어뷰징 방지 및 서버 운영</li>
            </ul>
            <br />

            <p className="text-lg font-bold">4. 이용자의 권리</p>
            <br />
            <p>
              로그인 이용자는 작성한 댓글을 직접 삭제할 수 있습니다. 계정 정보
              삭제 등 추가 요청은 아래 이메일로 문의해 주세요.
            </p>
            <br />

            <p className="text-lg font-bold">5. 제3자 서비스</p>
            <br />
            <p>
              본 사이트는 Google Analytics, Google AdSense, Discord OAuth를
              사용합니다. 각 서비스는 해당 사업자의 개인정보처리방침에 따라
              데이터를 수집·처리합니다. 법령에 따른 요구나 적법한 공공기관의
              요청이 있는 경우 수집된 정보를 제공할 수 있습니다.
            </p>
            <br />

            <p className="text-lg font-bold">6. 약관 변경</p>
            <br />
            <p>
              본 약관은 사이트 운영 방침 변경 등에 따라 수정될 수 있으며,
              변경 시 사이트 내 공지를 통해 안내합니다. 변경 후 계속 이용하시면
              변경된 약관에 동의하신 것으로 간주합니다.
            </p>
            <br />

            <p className="text-lg font-bold">7. 문의</p>
            <br />
            <p>
              약관 및 개인정보 관련 문의는 아래로 연락해 주세요:
              <br />- 이메일: bas.limbus@gmail.com
            </p>
          </div>
        </DialogBody>
        <DialogFooter placeholder="">
          <Button
            variant="text"
            color="red"
            onClick={handleOpen}
            className="mr-1 text-white"
            placeholder=""
          >
            <span>닫기</span>
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
};

export default PrivacyPolicy;