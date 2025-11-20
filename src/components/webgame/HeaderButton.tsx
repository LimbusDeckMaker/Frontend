import { useState } from "react";
import SettingsModal from "./SettingsModal";

export default function HeaderButton({
    stats,
    onInventoryToggle,
    inventoryOpen,
}: {
    stats: { hp: number; mp: number; str: number };
    onInventoryToggle: () => void;
    inventoryOpen: boolean;
}) {
    const [showSettings, setShowSettings] = useState(false);
    return (
        <div className="flex items-stretch justify-between h-24 ">
            <div />

            <div className="flex flex-col justify-between w-24 ml-4 text-lg text-[#FFD7AC]">
                <button
                    onClick={() => setShowSettings(!showSettings)}
                    className={`p-2 rounded ${showSettings ? "bg-[#8d6034]" : "bg-[#996633] hover:bg-[#e9bf92]"
                        }`}
                >
                    ⚙ 설정
                </button>

                <button
                    onClick={onInventoryToggle}
                    className={`p-2 rounded ${inventoryOpen ? "bg-[#8d6034]" : "bg-[#996633] hover:bg-[#e9bf92]"
                        }`}
                >
                    🎒 가방
                </button>

            </div>



            {/* 설정 모달 */}
            {showSettings && (
                <div className="absolute right-0 top-full mt-2">
                    <SettingsModal onClose={() => setShowSettings(false)} />
                </div>
            )}
        </div>

    )

}