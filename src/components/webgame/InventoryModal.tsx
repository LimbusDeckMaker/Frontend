export default function InventoryModal() {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">🎒 가방</h2>
      
      <div className="space-y-3">
        <div className="bg-gray-700 rounded-lg p-3 hover:bg-gray-600 cursor-pointer">
          <div className="font-semibold">체력 포션</div>
          <div className="text-sm text-gray-400">HP +30 회복</div>
          <div className="text-xs text-gray-500 mt-1">소지: 3개</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-3 hover:bg-gray-600 cursor-pointer">
          <div className="font-semibold">마나 포션</div>
          <div className="text-sm text-gray-400">MP +20 회복</div>
          <div className="text-xs text-gray-500 mt-1">소지: 5개</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-3 hover:bg-gray-600 cursor-pointer">
          <div className="font-semibold">낡은 검</div>
          <div className="text-sm text-gray-400">공격력 +5</div>
          <div className="text-xs text-gray-500 mt-1">장비됨</div>
        </div>
      </div>
    </div>
  );
}
