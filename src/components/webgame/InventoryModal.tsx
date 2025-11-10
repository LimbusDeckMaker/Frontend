export default function InventoryModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-0 h-full w-80 bg-gray-800 shadow-2xl border-l border-gray-700 flex z-10 animate-slideIn">
      {/* 닫기 버튼 */}
      <button
        onClick={onClose}
        className="w-8 bg-gray-700 hover:bg-gray-600 flex items-center justify-center border-r border-gray-600"
        title="닫기"
      >
        <div className="text-gray-300">◀</div>
      </button>
      
      {/* 가방 내용 */}
      <div className="flex-1 p-4 overflow-y-auto">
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
    </div>
  );
}