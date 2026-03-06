"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Switch Design System
 *
 * icon/text: text
 * label: 텍스트 라벨
 * labelSide: left
 * textColor: primary-100
 * toggleColor: primary-300 (on) / primary-450 (off)
 * toggleBgColor: primary-450
 */

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** 라벨 텍스트 */
  label?: string;
  /** 라벨 위치 */
  labelSide?: "left" | "right";
  /** 현재 상태 */
  checked?: boolean;
  /** 상태 변경 콜백 */
  onChange?: (checked: boolean) => void;
  /** 토글 크기 */
  size?: "lg" | "sm";
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className,
      label,
      labelSide = "left",
      checked = false,
      onChange,
      disabled,
      size = "lg",
      ...props
    },
    ref
  ) => {
    const handleClick = () => {
      if (!disabled && onChange) {
        onChange(!checked);
      }
    };

    const trackSize = size === "lg" ? "w-[52px] h-[28px]" : "w-[36px] h-[20px]";
    const thumbSize = size === "lg" ? "w-[22px] h-[22px]" : "w-[14px] h-[14px]";
    // lg: track 52 - thumb 22 - padding 3*2 = 여유 5px → on: 27px, off: 3px
    // sm: track 36 - thumb 14 - padding 3*2 = 여유 2px → on: 19px, off: 3px
    const thumbTranslate = checked
      ? size === "lg"
        ? "translate-x-[27px]"
        : "translate-x-[19px]"
      : "translate-x-[3px]";

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={cn(
          "inline-flex items-center gap-3 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
          labelSide === "right" && "flex-row-reverse",
          className
        )}
        onClick={handleClick}
        {...props}
      >
        {/* Label */}
        {label && (
          <span className="text-primary-100 font-sans text-pc-body select-none">
            {label}
          </span>
        )}

        {/* Toggle Track */}
        <div
          className={cn(
            "relative rounded-full transition-colors duration-200",
            trackSize,
            checked ? "bg-primary-300" : "bg-primary-450"
          )}
        >
          {/* Toggle Thumb */}
          <span
            className={cn(
              "absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-primary-100 shadow-sm transition-transform duration-200",
              thumbSize,
              thumbTranslate
            )}
          />
        </div>
      </button>
    );
  }
);

Switch.displayName = "Switch";

export { Switch };
