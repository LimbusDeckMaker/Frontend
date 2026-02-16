"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Toggle Design System
 *
 * Size: lg (40×40) | sm (20×20)  — PC/M 동일 사이즈
 * State: On / Off
 */

const toggleVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-200 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      size: {
        lg: "w-[72px] h-[40px]",
        sm: "w-[36px] h-[20px]",
      },
      checked: {
        true: "bg-primary-300",
        false: "bg-primary-450",
      },
    },
    defaultVariants: {
      size: "lg",
      checked: false,
    },
  }
);

const thumbVariants = cva(
  "pointer-events-none inline-block rounded-full bg-primary-100 shadow-md transition-transform duration-200 ease-in-out",
  {
    variants: {
      size: {
        lg: "w-[32px] h-[32px]",
        sm: "w-[16px] h-[16px]",
      },
      checked: {
        true: "",
        false: "translate-x-[4px]",
      },
    },
    compoundVariants: [
      { size: "lg", checked: true, class: "translate-x-[36px]" },
      { size: "sm", checked: true, class: "translate-x-[18px]" },
    ],
    defaultVariants: {
      size: "lg",
      checked: false,
    },
  }
);

export interface ToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** 토글 크기 (lg: 40×40, sm: 20×20) */
  size?: "lg" | "sm";
  /** 현재 상태 */
  checked?: boolean;
  /** 상태 변경 콜백 */
  onChange?: (checked: boolean) => void;
}

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, size = "lg", checked = false, onChange, disabled, ...props }, ref) => {
    const handleClick = () => {
      if (!disabled && onChange) {
        onChange(!checked);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={cn(toggleVariants({ size, checked, className }))}
        onClick={handleClick}
        {...props}
      >
        <span className={cn(thumbVariants({ size, checked }))} />
      </button>
    );
  }
);

Toggle.displayName = "Toggle";

export { Toggle, toggleVariants };
