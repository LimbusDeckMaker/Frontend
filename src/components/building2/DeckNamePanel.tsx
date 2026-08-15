import Image from "next/image";
import { CARD_KEYWORD_ICONS } from "./constants";

export default function DeckNamePanel() {
  return (
    <section className="relative ml-[16px] mt-[50px] h-[213px] w-[1230px] rounded-[2px] bg-primary-500">
      <h2 className="absolute left-[26px] top-[26px] text-pc-deck-title font-bold leading-[38px] text-primary-200">
        진동출혈자세가무너졌나안와울대심장빈틈스텔레토추뎀
      </h2>
      <div className="absolute right-[32px] top-[32px] flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <Image
            key={index}
            src={CARD_KEYWORD_ICONS[index % CARD_KEYWORD_ICONS.length]}
            alt="출혈"
            width={26}
            height={26}
            className="h-[26px] w-[26px] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.25)]"
          />
        ))}
      </div>
      <p className="absolute left-[26px] top-[104px] h-[82px] w-[1172px] overflow-hidden text-pc-deck-text font-normal leading-[27px] text-primary-100">
        텍스트 컬러. 위 ㄴ문구는 그대로 생략없이 이용해 주시면 됩니다. 텍스트
        크기와 백이 어두운 점을 감안하여 톤을 지정하였습니다. 혹시 눈 아프거나
        하시면 다른 색조합 해보겠습니다. 알려주세요. 텍스트 길어지면 여기서
        글자수컷+더보기(끝에 고정) 표기. 간격 최소 30. 첫날 저녁, 나는 사람이
        사는 곳에서 수천 마일 떨어진 사막 위에 누워 잠이 들었다. 넓은 바다
        한가운데 뗏목을 타고 흘러가는 난파선의 뱃사람보다도
      </p>
      <button
        type="button"
        className="absolute bottom-[31px] right-[32px] text-pc-deck-text leading-[25px] text-primary-200"
      >
        …더보기
      </button>
    </section>
  );
}
