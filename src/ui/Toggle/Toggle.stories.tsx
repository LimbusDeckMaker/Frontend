import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Toggle } from "./Toggle";

const meta = {
  title: "UI/Toggle",
  component: Toggle,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `Toggle 컴포넌트입니다. PC/Mobile 동일 사이즈.

**Size**: lg (40×40 thumb, 72×40 track) | sm (20×20 thumb, 36×20 track)
**State**: On / Off`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "radio",
      options: ["lg", "sm"],
      description: "토글 크기",
      table: { defaultValue: { summary: "lg" } },
    },
    checked: {
      control: "boolean",
      description: "토글 상태 (On/Off)",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "비활성화",
    },
  },
  args: { onChange: fn() },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Large (40×40) ────────────────────────────────────────

export const LargeOn: Story = {
  name: "Large / On",
  args: {
    size: "lg",
    checked: true,
  },
};

export const LargeOff: Story = {
  name: "Large / Off",
  args: {
    size: "lg",
    checked: false,
  },
};

// ─── Small (20×20) ────────────────────────────────────────

export const SmallOn: Story = {
  name: "Small / On",
  args: {
    size: "sm",
    checked: true,
  },
};

export const SmallOff: Story = {
  name: "Small / Off",
  args: {
    size: "sm",
    checked: false,
  },
};

// ─── State ────────────────────────────────────────────────

export const Disabled: Story = {
  name: "Disabled",
  args: {
    size: "lg",
    checked: false,
    disabled: true,
  },
};
