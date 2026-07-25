export default function DeckNamePanel() {
  return (
    <section className="mt-[50px] min-h-52 rounded-[1px] bg-[#170c0a] px-[26px] pb-[24px] pt-[26px]">
      <div className="flex items-start justify-between gap-8">
        <div className="min-w-0 flex-1 text-3xl font-bold leading-[38px]">
          <span className="text-[#6d421a]">덱 제목을 입력해 주세요.</span>
          <span className="text-[#996633]">
            {" "}
            진동출혈자세가무너졌나스텔레토추뎀
          </span>
        </div>
        <button
          type="button"
          aria-label="키워드 이모지"
          className="mt-[2px] h-8 w-9 rounded-[1px] bg-[#3a2716] text-[#996633]"
        >
          □
        </button>
      </div>
      <p className="mt-[36px] w-full text-xl font-normal leading-[27px]">
        <span className="text-[#996633]">
          덱 운영과 관련한 팁 또는 메모를 작성해 주세요. 생략 가능하며,
          텍스트가 3줄을 넘어가면 저장창에서 &apos;...더보기&apos;를 통해 접고 펼 수
          있습니다.{" "}
        </span>
        <span className="text-[#ffd7ac]">
          텍스트 컬러. 위 ㄴ문구는 그대로 생략없이 이용해 주시면 됩니다. 텍스트
          크기와 백이 어두운 점을 감안하여 톤을 지정하였습니다. 혹시 눈
          아프거나 하시면 다른 색조합 해보겠습니다. 알려주세요. 텍스트 길어지면
          여기서 글자수컷+더보기(끝에 고정) 표기. 여백 최소 30
        </span>
      </p>
    </section>
  );
}
