export default function SettingsMenu() {
  return (
    <div className="absolute top-14 right-0 bg-[#f8e4b1] text-[#3b2b20] p-4 rounded shadow-lg w-56">
      <div className="flex flex-col gap-3">
        <div className="font-bold border-b border-[#3b2b20] pb-1">
          설정
        </div>
        <div>
          <label className="text-sm">BGM</label>
          <input type="range" min={0} max={100} defaultValue={60} className="w-full" />
        </div>
        <div>
          <label className="text-sm">효과음</label>
          <input type="range" min={0} max={100} defaultValue={80} className="w-full" />
        </div>
      </div>
    </div>
  );
}
