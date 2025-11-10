export default function SettingsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute right-0 top-12 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 text-sm z-20 w-56">
      <div className="flex flex-col gap-3">
        <div className="font-bold border-b border-gray-600 pb-1 flex justify-between items-center">
          설정
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xs"
            title="닫기"
          >
            ✕
          </button>
        </div>

        <div>
          <label className="text-sm block mb-1">🎵 BGM</label>
          <input
            type="range"
            min={0}
            max={100}
            defaultValue={60}
            className="w-full accent-blue-500"
          />
        </div>

        <div>
          <label className="text-sm block mb-1">🔊 효과음</label>
          <input
            type="range"
            min={0}
            max={100}
            defaultValue={80}
            className="w-full accent-green-500"
          />
        </div>

        <button className="bg-gray-700 hover:bg-gray-600 rounded-md py-1 mt-2">
          저장
        </button>
      </div>
    </div>
  );
}
