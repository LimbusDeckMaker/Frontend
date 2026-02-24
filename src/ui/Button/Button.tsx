import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center whitespace-nowrap", // 레이아웃 및 정렬
    "font-sans font-medium", // 폰트 스타일
    "shadow-sm transition-colors", // 그림자 및 전환 효과
    "focus-visible:outline-none", // 포커스 시 아웃라인 제거
    "disabled:pointer-events-none disabled:opacity-50", // 비활성화 상태 스타일
  ].join(" "),
  {
    variants: {
      colorVariation: {
        default:
          "bg-primary-200 text-primary-100 active:bg-primary-400 active:text-primary-200",
        "color-1":
          "bg-primary-300 text-primary-100 active:bg-primary-400 active:text-primary-200",
        "color-2":
          "bg-primary-200 text-primary-100 active:bg-primary-300 active:text-primary-400",
        "color-3":
          "bg-primary-400 text-primary-200 active:bg-primary-300 active:text-primary-400",
        "color-4":
          "bg-primary-200 text-primary-100 active:bg-primary-450 active:text-primary-200 focus:bg-primary-300 focus:text-primary-400",
        "color-4.5":
          "bg-primary-200 text-primary-100 active:bg-primary-450 active:text-primary-100 focus:bg-primary-100 focus:text-primary-200",
      },
      size: {
        "pc-large": "w-[300px] h-[97px] px-8 text-[24px]",
        "pc-small": "w-[114px] h-[45px] px-4 text-[16px]",
        "pc-tiny": "w-[60px] h-[34px] px-2 text-[14px]",
        "pc-sq-medium": "w-[83px] h-[83px] text-[16px]",
        "pc-sq-tiny": "w-[60px] h-[60px] text-[14px]",
        "mb-large": "w-[150px] h-[55px] px-4 text-[21px]",
        "mb-small": "w-[90px] h-[35px] px-3 text-[14px]",
        "mb-tiny": "w-[54px] h-[34px] px-2 text-[12px]",
        "mb-sq-medium": "w-[59px] h-[59px] text-[14px]",
        "mb-sq-tiny": "w-[40px] h-[40px] text-[12px]",
      },
      width: {
        full: "w-full",
        auto: "w-auto",
      },
      height: {
        auto: "h-auto",
      },
      radius: {
        "5": "rounded-[5px]",
        "10": "rounded-[10px]",
        "15": "rounded-[15px]",
        full: "rounded-full",
      },
      leftIcon: {
        true: "gap-2",
        false: "",
      },
      rightIcon: {
        true: "gap-2",
        false: "",
      },
    },
    defaultVariants: {
      colorVariation: "default",
      size: "pc-large",
      radius: "5",
      leftIcon: false,
      rightIcon: false,
    },
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<VariantProps<typeof buttonVariants>, "leftIcon" | "rightIcon"> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      size,
      width,
      height,
      radius,
      colorVariation,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(
          buttonVariants({
            size,
            width,
            height,
            radius,
            colorVariation,
            leftIcon: !!leftIcon,
            rightIcon: !!rightIcon,
            className,
          })
        )}
        ref={ref}
        {...props}
      >
        {leftIcon && (
          <div className="pointer-events-none [&>svg]:w-[25px] [&>svg]:h-[25px]">
            {leftIcon}
          </div>
        )}
        {children}
        {rightIcon && (
          <div className="pointer-events-none [&>svg]:w-[25px] [&>svg]:h-[25px]">
            {rightIcon}
          </div>
        )}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
