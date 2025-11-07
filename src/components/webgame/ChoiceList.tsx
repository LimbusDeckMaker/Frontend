export default function ChoiceList({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const choices = [
    "자신은 전골에 숙주를 꼭 넣는다고 말한다.",
    "전골 레시피가 담긴 종이를 건넨다.",
    "더 말하고 싶지만 입을 다문다."
  ];

  return (
    <div className="mt-3">
      <div
        className={`transition-all duration-500 overflow-hidden ${
          open ? 'max-h-60' : 'max-h-0'
        }`}
      >
        <div className="space-y-2 overflow-y-auto max-h-56" style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#c89b6d #2e1e13'
        }}>
          {choices.map((choice, idx) => (
            <button
              key={idx}
              className="w-full text-left bg-[#f8e4b1] text-[#3b2b20] px-4 py-2 rounded font-bold hover:bg-[#f0d89f] transition-colors"
            >
              {choice}
            </button>
          ))}
        </div>
      </div>
      
      <button
        onClick={onToggle}
        className="w-full mt-3 bg-[#c89b6d] text-[#3b2b20] px-4 py-2 rounded font-bold hover:bg-[#b88a5d] transition-colors"
      >
        {open ? '▼' : '▲'}
      </button>
    </div>
  );
}