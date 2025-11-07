"use client";

export default function DialogBox({ choicesOpen }: { choicesOpen: boolean }) {
  const longText = `"여긴 위험해 보여... 하지만 뭔가 중요한 게 있을지도 몰라. 이 지역은 오래전부터 마법사들이 실험을 하던 곳으로 알려져 있어. 많은 모험가들이 이곳에서 보물을 찾으려 했지만, 대부분은 돌아오지 못했지. 하지만 나는 다를 거야. 내게는 특별한 능력이 있으니까."`;

  return (
    <div
      className="transition-all duration-500 bg-[#3b2b20] text-[#f0e0c0] p-4 rounded-lg overflow-y-auto"
      style={{
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        scrollbarWidth: 'thin',
        scrollbarColor: '#c89b6d #2e1e13'
      }}
    >
      <p className="leading-relaxed">{longText}</p>
    </div>
  );
}
