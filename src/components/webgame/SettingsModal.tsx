export default function SettingsModal({ onSave }: { onSave?: () => void }) {
  return (
    <div>
      <h2 className="font-bold text-lg border-b border-gray-600 pb-2 mb-4">
        설정
      </h2>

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

      <div className="mt-4">
        <label className="text-sm block mb-1">🔊 효과음</label>
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={80}
          className="w-full accent-green-500"
        />
      </div>

      <button className="bg-gray-700 hover:bg-gray-600 rounded-md py-1 mt-6 w-full text-center">
        저장
      </button>
    </div>
  );
}
