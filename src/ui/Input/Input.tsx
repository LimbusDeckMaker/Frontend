import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Input Design System
 *
 * Size: pc (609×45) | mb (320×45)
 * Radius: square (R5) | round (R20)
 * BgColor: default (dark) | light
 * Icon: No Icon | Left Icon | Right Icon
 * State: Basics (placeholder) | Typing (focused)
 */

const inputVariants = cva(
  "flex w-full px-3 py-1 font-sans shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium text-primary-100 placeholder:text-primary-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-200 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      bgColor: {
        default: "bg-primary-450",
        light: "bg-primary-400",
      },
      size: {
        pc: "w-[609px] h-[45px] text-[24px]",
        mb: "w-[320px] h-[45px] text-[21px]",
      },
      radius: {
        square: "rounded-[5px]",
        round: "rounded-[20px]",
      },
      leftIcon: {
        true: "pl-[50px]",
        false: "",
      },
      rightIcon: {
        true: "pr-[50px]",
        false: "",
      },
    },
    defaultVariants: {
      bgColor: "default",
      size: "pc",
      radius: "square",
      leftIcon: false,
      rightIcon: false,
    },
  }
);

export interface InputProps
  extends Omit<React.ComponentProps<"input">, "size">,
    Omit<VariantProps<typeof inputVariants>, "leftIcon" | "rightIcon"> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, size, radius, leftIcon, rightIcon, bgColor, ...props },
    ref
  ) => {
    return (
      <div className="relative w-fit">
        {leftIcon && (
          <div className="absolute left-[16px] top-1/2 -translate-y-1/2 text-primary-100 pointer-events-none [&>svg]:w-[25px] [&>svg]:h-[25px]">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            inputVariants({
              size,
              radius,
              leftIcon: !!leftIcon,
              rightIcon: !!rightIcon,
              bgColor,
              className,
            })
          )}
          ref={ref}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-[16px] top-1/2 -translate-y-1/2 text-primary-100 pointer-events-none [&>svg]:w-[25px] [&>svg]:h-[25px]">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input, inputVariants };
