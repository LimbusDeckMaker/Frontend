import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-sans font-medium shadow-sm transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:bg-primary-400 active:text-primary-200",
  {
    variants: {
      bgColor: {
        default: "bg-primary-200",
      },
      textColor: {
        default: "text-primary-100",
      },
      size: {
        pc: "px-8 text-[24px]",
        mb: "px-4 text-[21px]",
      },
      width: {
        default: "w-[300px]",
        full: "w-full",
        auto: "w-auto",
      },
      height: {
        pc: "h-[97px]",
        mb: "h-[55px]",
        auto: "h-auto",
      },
      radius: {
        square: "rounded-[5px]",
        round: "rounded-[20px]",
        "5": "rounded-[5px]",
        "10": "rounded-[10px]",
        "15": "rounded-[15px]",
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
      bgColor: "default",
      textColor: "default",
      size: "pc",
      width: "default",
      height: "pc",
      radius: "square",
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
      bgColor,
      textColor,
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
            bgColor,
            textColor,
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
