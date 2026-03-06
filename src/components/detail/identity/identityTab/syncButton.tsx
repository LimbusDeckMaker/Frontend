"use client";

import useStore from "@/zustand/store";
import { cn } from "@/lib/utils";

const SyncButton = () => {
    const synchronization = useStore((state) => state.synchronizationState);
    const setSynchronization = useStore((state) => state.setSynchronizationState);

    const is4Sync = synchronization.synchronization === 1;

    const handleToggle = () => {
        setSynchronization({
            synchronization: is4Sync ? 0 : 1,
        });
    };

    return (
        <button
            type="button"
            onClick={handleToggle}
            className="flex items-center justify-end gap-2 w-full h-[29px] bg-primary-500 px-2 md:px-4 font-sansLight text-sm md:text-base text-white rounded-t-lg"
            aria-pressed={is4Sync}
            aria-label={is4Sync ? "IV동기화" : "III동기화"}
        >
            <span className="whitespace-nowrap font-sans font-medium text-primary-100">동기화</span>
            <div
                role="group"
                aria-label="동기화 레벨 선택"
                className="flex items-center rounded overflow-hidden bg-primary-400 min-w-24 h-[21.75px]"
            >
                <span
                    className={cn(
                        "flex-1 px-2 py-0.5 text-sm font-bold transition-colors cursor-pointer",
                        !is4Sync ? "bg-primary-300 text-primary-100" : "bg-transparent text-primary-200 hover:bg-primary-450"
                    )}
                >
                    III
                </span>
                <span
                    className={cn(
                        "flex-1 px-2 py-0.5 text-sm font-bold transition-colors cursor-pointer",
                        is4Sync ? "bg-primary-300 text-primary-100" : "bg-transparent text-primary-200 hover:bg-primary-450"
                    )}
                >
                    IV
                </span>
            </div>
        </button>
    );
};

export default SyncButton;
