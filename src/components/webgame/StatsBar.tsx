
export default function StatsBar({ hp, mp }: { hp: number; mp: number }) {
  const hpPercent = Math.max(0, Math.min(100, hp));
  const mpValue = Math.max(-45, Math.min(45, mp));
  
  // 정신력
  const isPositive = mpValue >= 0;
  const mentality = (Math.abs(mpValue) / 45) * 50;

  return (
    <div className="flex flex-col items-center bg-[#3a2716] gap-4">
      <div className="  px-4">
        <div className="text-xs text-gray-300">체력 {hp}/100</div>
        <div className="w-96 bg-gray-700 rounded-full h-3">
          <div
            className="bg-red-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-300">정신력 {mp}</div>
        <div className="w-96 bg-gray-700 rounded-full h-3 relative flex items-center">
          {/* 중앙 표시선 */}
          <div className="absolute left-1/2 top-0 w-0.5 h-3 bg-gray-400 z-10" />
          
          {/* 정신력 바 */}
          <div 
            className={`absolute h-3 rounded-full transition-all duration-300 ${
              isPositive ? 'bg-blue-500' : 'bg-red-500'
            }`}
            style={{
              width: `${mentality}%`,
              left: isPositive ? '50%' : `${50 - mentality}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}