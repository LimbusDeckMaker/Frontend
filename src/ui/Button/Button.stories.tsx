import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { LuSearch, LuPlus, LuSettings, LuChevronRight } from "react-icons/lu";

import { Button } from "./Button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `버튼 컴포넌트입니다.

**Shape**: icon-txt | txt | icon | icon-round | full-round | round-15 | round-10 | round-5
**Size**: rect-lg | rect-sm | rect-xs | sphere-md | square-xs
**Color**: color1 ~ color5
**State**: active(on) / inactive(off) — press는 CSS active로 처리`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    shape: {
      control: "select",
      options: [
        "icon-txt",
        "txt",
        "icon",
        "icon-round",
        "full-round",
        "round-15",
        "round-10",
        "round-5",
      ],
      description: "버튼 형태 (border-radius 결정)",
      table: { defaultValue: { summary: "round-5" } },
    },
    size: {
      control: "select",
      options: ["rect-lg", "rect-sm", "rect-xs", "sphere-md", "square-xs"],
      description: "버튼 크기",
      table: { defaultValue: { summary: "rect-lg" } },
    },
    colorScheme: {
      control: "select",
      options: ["color1", "color2", "color3", "color4", "color5"],
      description: "컬러 테마",
      table: { defaultValue: { summary: "color1" } },
    },
    active: {
      control: "boolean",
      description: "활성/비활성 상태 (on/off)",
      table: { defaultValue: { summary: "true" } },
    },
    label: {
      control: "text",
      description: "버튼 텍스트",
    },
    leftIcon: { control: false, description: "왼쪽 아이콘" },
    rightIcon: { control: false, description: "오른쪽 아이콘" },
    icon: { control: false, description: "아이콘 only 모드에서 사용" },
  },
  args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Shape Variants ───────────────────────────────────────

export const IconAndText: Story = {
  name: "Shape: Icon & Txt",
  args: {
    shape: "icon-txt",
    size: "rect-lg",
    colorScheme: "color1",
    label: "Button",
    leftIcon: <LuSearch />,
  },
};

export const TextOnly: Story = {
  name: "Shape: Txt",
  args: {
    shape: "txt",
    size: "rect-lg",
    colorScheme: "color1",
    label: "Button",
  },
};

export const IconOnly: Story = {
  name: "Shape: Icon",
  args: {
    shape: "icon",
    size: "square-xs",
    colorScheme: "color1",
    icon: <LuSettings />,
  },
};

export const IconRound: Story = {
  name: "Shape: Icon Round",
  args: {
    shape: "icon-round",
    size: "sphere-md",
    colorScheme: "color1",
    icon: <LuPlus />,
  },
};

export const FullRound: Story = {
  name: "Shape: Full Round",
  args: {
    shape: "full-round",
    size: "rect-lg",
    colorScheme: "color1",
    label: "Button",
  },
};

export const Round15: Story = {
  name: "Shape: Round 15",
  args: {
    shape: "round-15",
    size: "rect-lg",
    colorScheme: "color1",
    label: "Button",
  },
};

export const Round10: Story = {
  name: "Shape: Round 10",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Button",
  },
};

export const Round5: Story = {
  name: "Shape: Round 5",
  args: {
    shape: "round-5",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Button",
  },
};

// ─── Size Variants ────────────────────────────────────────

export const RectLarge: Story = {
  name: "Size: Rectangle Large",
  args: {
    shape: "round-5",
    size: "rect-lg",
    colorScheme: "color1",
    label: "Large Button",
  },
};

export const RectSmall: Story = {
  name: "Size: Rectangle Small",
  args: {
    shape: "round-5",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Small",
  },
};

export const RectTiny: Story = {
  name: "Size: Rectangle Tiny",
  args: {
    shape: "round-5",
    size: "rect-xs",
    colorScheme: "color1",
    label: "Tiny",
  },
};

export const SphereMedium: Story = {
  name: "Size: Sphere Medium",
  args: {
    shape: "icon-round",
    size: "sphere-md",
    colorScheme: "color1",
    icon: <LuPlus />,
  },
};

export const SquareTiny: Story = {
  name: "Size: Square Tiny",
  args: {
    shape: "icon",
    size: "square-xs",
    colorScheme: "color1",
    icon: <LuChevronRight />,
  },
};

// ─── Color Variants ───────────────────────────────────────

export const Color1: Story = {
  name: "Color: 1 (Primary Brown)",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Color 1",
  },
};

export const Color2: Story = {
  name: "Color: 2 (Dark)",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color2",
    label: "Color 2",
  },
};

export const Color3: Story = {
  name: "Color: 3 (Medium)",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color3",
    label: "Color 3",
  },
};

export const Color4: Story = {
  name: "Color: 4 (Outline)",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color4",
    label: "Color 4",
  },
};

export const Color5: Story = {
  name: "Color: 5 (Light)",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color5",
    label: "Color 5",
  },
};

// ─── State Variants ───────────────────────────────────────

export const StateOn: Story = {
  name: "State: On",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Active",
    active: true,
  },
};

export const StateOff: Story = {
  name: "State: Off",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Inactive",
    active: false,
  },
};

export const Disabled: Story = {
  name: "State: Disabled",
  args: {
    shape: "round-10",
    size: "rect-sm",
    colorScheme: "color1",
    label: "Disabled",
    disabled: true,
  },
};

// ─── Complex Combinations ─────────────────────────────────

export const IconTextWithRightArrow: Story = {
  name: "Combo: Text + Right Icon",
  args: {
    shape: "round-10",
    size: "rect-lg",
    colorScheme: "color1",
    label: "다음으로",
    rightIcon: <LuChevronRight />,
  },
};
