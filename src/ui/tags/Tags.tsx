"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Tags Design System
 *
 * icon/text: text (텍스트 기반)
 * direction: PC → left (가로), Mobile → upper (세로)
 * LNBselectColor: primary-300
 * LNBbgColor: primary-500
 * textColor: primary-100
 */

const tagsVariants = cva(
  "inline-flex items-center font-sans text-primary-100 cursor-pointer transition-colors duration-150 select-none",
  {
    variants: {
      /** 선택 상태 */
      selected: {
        true: "bg-primary-300",
        false: "bg-primary-500 hover:bg-primary-450",
      },
      /** 방향: PC(left=가로) / Mobile(upper=세로) */
      direction: {
        left: "flex-row gap-2 px-4 py-2 rounded-[5px]",
        upper: "flex-col gap-1 px-3 py-2 rounded-[5px] text-center",
      },
      /** 크기 */
      size: {
        pc: "text-pc-body h-[40px]",
        mb: "text-m-body h-[36px]",
      },
    },
    defaultVariants: {
      selected: false,
      direction: "left",
      size: "pc",
    },
  }
);

export interface TagsProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    VariantProps<typeof tagsVariants> {
  /** 태그 텍스트 */
  label: string;
  /** 왼쪽 아이콘 (옵션) */
  icon?: React.ReactNode;
  /** 선택 변경 콜백 */
  onToggle?: (selected: boolean) => void;
}

const Tags = React.forwardRef<HTMLButtonElement, TagsProps>(
  (
    {
      className,
      label,
      icon,
      selected = false,
      direction,
      size,
      onToggle,
      onClick,
      ...props
    },
    ref
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onToggle?.(!selected);
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={!!selected}
        className={cn(tagsVariants({ selected, direction, size, className }))}
        onClick={handleClick}
        {...props}
      >
        {icon && (
          <span className="inline-flex shrink-0 [&>svg]:w-4 [&>svg]:h-4">
            {icon}
          </span>
        )}
        <span>{label}</span>
      </button>
    );
  }
);

Tags.displayName = "Tags";

export { Tags, tagsVariants };
