import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button Design System
 *
 * Shape: icon-txt | txt | icon | icon-round | full-round | round-15 | round-10 | round-5
 * Size: rect-lg | rect-sm | rect-xs | sphere-md | square-xs
 * Color: color1 ~ color5
 * State: on | off | press (handled via CSS pseudo-classes + variant)
 */

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-sans transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 select-none",
  {
    variants: {
      /** 버튼 형태 */
      shape: {
        "icon-txt": "rounded-[5px]",
        txt: "rounded-[5px]",
        icon: "rounded-[5px]",
        "icon-round": "rounded-full",
        "full-round": "rounded-full",
        "round-15": "rounded-[15px]",
        "round-10": "rounded-[10px]",
        "round-5": "rounded-[5px]",
      },

      /** 버튼 크기 */
      size: {
        "rect-lg": "h-[45px] px-6 text-pc-body",
        "rect-sm": "h-[36px] px-4 text-pc-caption",
        "rect-xs": "h-[28px] px-3 text-pc-caption",
        "sphere-md": "w-[40px] h-[40px] p-0",
        "square-xs": "w-[28px] h-[28px] p-0",
      },

      /** 컬러 테마 */
      colorScheme: {
        color1:
          "bg-primary-300 text-primary-100 hover:bg-primary-400 active:bg-primary-500",
        color2:
          "bg-primary-450 text-primary-100 hover:bg-primary-400 active:bg-primary-500",
        color3:
          "bg-primary-200 text-primary-500 hover:bg-primary-300 active:bg-primary-400",
        color4:
          "bg-transparent text-primary-100 border border-primary-200 hover:bg-primary-450 active:bg-primary-400",
        color5:
          "bg-primary-100 text-primary-500 hover:bg-primary-200 active:bg-primary-300",
      },

      /** 활성 상태 */
      state: {
        on: "",
        off: "opacity-50",
        press: "",
      },
    },
    defaultVariants: {
      shape: "round-5",
      size: "rect-lg",
      colorScheme: "color1",
      state: "on",
    },
  }
);

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    Omit<VariantProps<typeof buttonVariants>, "state"> {
  /** 버튼 텍스트 */
  label?: string;
  /** 왼쪽 아이콘 */
  leftIcon?: React.ReactNode;
  /** 오른쪽 아이콘 */
  rightIcon?: React.ReactNode;
  /** 아이콘 only (shape가 icon, icon-round, sphere-md, square-xs일 때) */
  icon?: React.ReactNode;
  /** 비활성 상태 스타일 (on/off) */
  active?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      shape,
      size,
      colorScheme,
      active = true,
      label,
      leftIcon,
      rightIcon,
      icon,
      children,
      ...props
    },
    ref
  ) => {
    const isIconOnly =
      shape === "icon" ||
      shape === "icon-round" ||
      size === "sphere-md" ||
      size === "square-xs";

    return (
      <button
        ref={ref}
        className={cn(
          buttonVariants({
            shape,
            size,
            colorScheme,
            state: active ? "on" : "off",
            className,
          })
        )}
        {...props}
      >
        {isIconOnly ? (
          icon
        ) : (
          <>
            {leftIcon && (
              <span className="inline-flex shrink-0 [&>svg]:w-5 [&>svg]:h-5">
                {leftIcon}
              </span>
            )}
            {label && <span>{label}</span>}
            {children}
            {rightIcon && (
              <span className="inline-flex shrink-0 [&>svg]:w-5 [&>svg]:h-5">
                {rightIcon}
              </span>
            )}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
