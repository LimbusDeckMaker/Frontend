export default function HeaderButton({
  stats,
  onInventoryToggle,
  inventoryOpen,
  onSettingsToggle,
  settingsOpen,
}: {
  stats: { hp: number; mp: number; str: number };
  onInventoryToggle: () => void;
  inventoryOpen: boolean;
  onSettingsToggle: () => void;
  settingsOpen: boolean;
}) {
  return (
    <div className="flex items-stretch justify-between h-24 ">
      <div />

      <div className="flex flex-col justify-between w-24 ml-4 text-lg text-[#FFD7AC]">
        <button
          onClick={onSettingsToggle}
          className={`p-2 rounded ${
            settingsOpen ? "bg-[#8d6034]" : "bg-[#996633] hover:bg-[#e9bf92]"
          }`}
        >
          ⚙ 설정
        </button>

        <button
          onClick={onInventoryToggle}
          className={`p-2 rounded ${
            inventoryOpen ? "bg-[#8d6034]" : "bg-[#996633] hover:bg-[#e9bf92]"
          }`}
        >
          🎒 가방
        </button>
      </div>
    </div>
  );
}
