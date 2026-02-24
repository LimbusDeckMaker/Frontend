import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

import { cn } from "@/lib/utils";

const toggleVariants = cva(
  "inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      color: {
        "color-1": "bg-primary-300 text-primary-450",
        "color-2": "bg-primary-100 text-primary-300",
      },
      size: {
        lg: "w-[40px] h-[40px] text-[24px]",
        sm: "w-[20px] h-[20px] text-[12px]",
      },
    },
    defaultVariants: {
      color: "color-1",
      size: "lg",
    },
  }
);

export interface ToggleProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    VariantProps<typeof toggleVariants> {
  isToggled?: boolean;
}

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, color, size, isToggled = false, ...props }, ref) => {
    return (
      <button
        className={cn(toggleVariants({ color, size, className }))}
        ref={ref}
        type="button"
        aria-pressed={isToggled}
        {...props}
      >
        {isToggled ? <FaCheckCircle /> : <FaRegCircle />}
      </button>
    );
  }
);
Toggle.displayName = "Toggle";

export { Toggle, toggleVariants };
