import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Switch } from "./Switch";

const meta = {
  title: "UI/Switch",
  component: Switch,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `Switch 컴포넌트입니다. 라벨이 포함된 토글 스위치.

**label**: 텍스트 라벨
**labelSide**: left | right
**textColor**: primary-100
**toggleColor**: primary-300 (on) / primary-450 (off)
**toggleBgColor**: primary-450`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text", description: "라벨 텍스트" },
    labelSide: {
      control: "radio",
      options: ["left", "right"],
      description: "라벨 위치",
      table: { defaultValue: { summary: "left" } },
    },
    checked: {
      control: "boolean",
      description: "On/Off 상태",
      table: { defaultValue: { summary: "false" } },
    },
    size: {
      control: "radio",
      options: ["lg", "sm"],
      description: "토글 크기",
      table: { defaultValue: { summary: "lg" } },
    },
    disabled: { control: "boolean", description: "비활성화" },
  },
  args: { onChange: fn() },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Basic ────────────────────────────────────────────────

export const LabelLeftOn: Story = {
  name: "Label Left / On",
  args: {
    label: "동기화",
    labelSide: "left",
    checked: true,
    size: "lg",
  },
};

export const LabelLeftOff: Story = {
  name: "Label Left / Off",
  args: {
    label: "동기화",
    labelSide: "left",
    checked: false,
    size: "lg",
  },
};

export const LabelRightOn: Story = {
  name: "Label Right / On",
  args: {
    label: "4동기화",
    labelSide: "right",
    checked: true,
    size: "lg",
  },
};

// ─── Size ─────────────────────────────────────────────────

export const SmallOn: Story = {
  name: "Small / On",
  args: {
    label: "옵션",
    labelSide: "left",
    checked: true,
    size: "sm",
  },
};

export const SmallOff: Story = {
  name: "Small / Off",
  args: {
    label: "옵션",
    labelSide: "left",
    checked: false,
    size: "sm",
  },
};

// ─── State ────────────────────────────────────────────────

export const NoLabel: Story = {
  name: "No Label",
  args: {
    checked: true,
    size: "lg",
  },
};

export const Disabled: Story = {
  name: "Disabled",
  args: {
    label: "비활성화",
    labelSide: "left",
    checked: false,
    size: "lg",
    disabled: true,
  },
};
