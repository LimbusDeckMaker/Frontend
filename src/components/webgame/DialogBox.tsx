"use client";

export default function DialogBox({ choicesOpen }: { choicesOpen: boolean }) {
  const longText = `"얼굴 붉은 아저씨가 사는 별을 알고 있다. 그 아저씨가 하루종일 하는 거라곤 계산하는 것뿐인데,

'나는 중요한 일을 하고 있다'고 잘난 척한다. 하지만 그건 사람이 아니다. 버섯이다.

고양이로 태어나 인간 세상에 살게 된 것도 이제 2년이 넘었다. 나로서는 이 정도로 식견 있는 고양이는 다시없을 거라 생각했는데, 지난번에 듣도 보도 못한 무르[15] 라는 동족이 불쑥 나타나 기염을 토하는 바람에 살짝 놀랐다. 잘 들어보니 실은 백 년 전에 죽었는데 어쩌다가 호기심이 발동하여 나를 놀라게 하려고 일부러 유령이 되어 멀리 저승에서 출장을 왔다고 한다. 이 고양이는 어머니를 만나러 갈 때 인사의 징표로 물고기 한 마리를 물고 갔는데 도중에 도저히 참을 수 없어 자신이 먹어버렸을 정도로 불효자인 만큼, 재주도 인간에게 지지 않을 정도로 상당하다. 한번은 시를 지어 주인을 놀라게 한 적도 있다고 한다. 이런 호걸이 한 세기도 전에 출현했다면, 나처럼 변변치 않은 놈은 진작 이 세상에 하직을 고하고 무하유향(無何有鄕)에 돌아가 유유자적해도 좋을 것이다."`;

  return (
    <div
      className="transition-all duration-500 text-lg bg-[#3a2716] text-[#ffd7ac] p-4 rounded-lg overflow-y-auto"
      style={{
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        scrollbarWidth: 'thin',
        scrollbarColor: '#c89b6d #2e1e13'
      }}
    >
      <p className="leading-relaxed whitespace-pre-line">{longText}</p>
    </div>
  );
}
