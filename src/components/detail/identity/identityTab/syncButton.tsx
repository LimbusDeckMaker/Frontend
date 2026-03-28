"use client";

import useStore from "@/zustand/store";
import { cn } from "@/lib/utils";
import sinnersData from "@/constants/sinners.json";

interface SyncButtonProps {
    character?: string;
}

const SyncButton = ({ character }: SyncButtonProps) => {
    const synchronization = useStore((state) => state.synchronizationState);
    const setSynchronization = useStore((state) => state.setSynchronizationState);

    const is4Sync = synchronization.synchronization === 1;

    const sinnerIdx = character
        ? sinnersData.findIndex((s) => s.name === character)
        : -1;
    const logoNumber = sinnerIdx >= 0 ? sinnerIdx + 1 : 1;

    const handleToggle = () => {
        setSynchronization({ synchronization: is4Sync ? 0 : 1 });
    };

    return (
        <button
            type="button"
            onClick={handleToggle}
            aria-pressed={is4Sync}
            aria-label={is4Sync ? "IV동기화" : "III동기화"}
            className="relative pt-2 sm:pt-0 flex items-center justify-end sm:justify-center gap-2 w-full h-[32px] sm:h-[52px] px-2 sm:pr-0 font-sansLight text-[14px] text-white rounded-t-lg sm:rounded-tl-lg sm:rounded-bl-lg sm:rounded-tr-none sm:rounded-br-none bg-primary-500 overflow-hidden sm:overflow-visible sm:mb-1"
        >
            {/* small 사이즈 시 왼쪽 136/330 배경 로고 - sm 이상에선 숨김 */}
            <div
                className="absolute left-0 top-1/2 min-h-[600%] -translate-y-1/2 sm:hidden bg-no-repeat bg-left pointer-events-none z-0 opacity-40"
                style={{
                    width: "calc(136 / 330 * 100%)",
                    backgroundImage: `url(/assets/profile/logo/${logoNumber}.webp)`,
                    backgroundSize: "100% auto",
                }}
            />
            <span className="relative z-10 whitespace-nowrap font-sans text-primary-100 text-[12px] sm:text-[16px]">동기화</span>
            <div
                role="group"
                aria-label="동기화 레벨 선택"
                className="relative z-10 flex items-center rounded overflow-hidden bg-primary-450 min-w-24 sm:min-w-0 sm:w-fit sm:justify-between sm:h-[32px] h-[21.75px]"
            >
                {/* 슬라이딩 배경 인디케이터 */}
                <div
                    className="absolute inset-y-0 left-0 w-1/2 rounded bg-primary-300 transition-all duration-200 ease-out"
                    style={{
                        transform: is4Sync ? "translateX(100%)" : "translateX(0)",
                    }}
                />
                <span
                    className={cn(
                        "relative z-10 flex-1 sm:flex-none sm:w-[34px] sm:h-[32px] sm:flex sm:items-center sm:justify-center px-2 py-0.5 sm:px-0 sm:py-0 text-[16px] font-bold transition-colors duration-200 pointer-events-none",
                        !is4Sync ? "text-primary-100" : "text-primary-200"
                    )}
                >
                    III
                </span>
                <span
                    className={cn(
                        "relative z-10 flex-1 sm:flex-none sm:w-[34px] sm:h-[32px] sm:flex sm:items-center sm:justify-center px-2 py-0.5 sm:px-0 sm:py-0 text-[16px] font-bold transition-colors duration-200 pointer-events-none",
                        is4Sync ? "text-primary-100" : "text-primary-200"
                    )}
                >
                    IV
                </span>
            </div>
        </button>
    );
};

export default SyncButton;
