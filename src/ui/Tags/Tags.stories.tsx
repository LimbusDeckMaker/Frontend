import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Tags } from "./Tags";

const meta = {
  title: "UI/Tags",
  component: Tags,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `Tags (LNB 탭) 컴포넌트입니다.

**direction**: left (PC, 가로 배치) | upper (Mobile, 세로 배치)
**selected**: LNBselectColor(primary-300) / LNBbgColor(primary-500)
**textColor**: primary-100`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text", description: "태그 텍스트" },
    selected: {
      control: "boolean",
      description: "선택 상태",
      table: { defaultValue: { summary: "false" } },
    },
    direction: {
      control: "radio",
      options: ["left", "upper"],
      description: "방향 (PC: left, Mobile: upper)",
      table: { defaultValue: { summary: "left" } },
    },
    size: {
      control: "radio",
      options: ["pc", "mb"],
      description: "크기",
      table: { defaultValue: { summary: "pc" } },
    },
    icon: { control: false },
  },
  args: { onToggle: fn() },
} satisfies Meta<typeof Tags>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── PC (direction: left) ─────────────────────────────────

export const PC_Unselected: Story = {
  name: "PC / Unselected",
  args: {
    label: "스킬",
    direction: "left",
    size: "pc",
    selected: false,
  },
};

export const PC_Selected: Story = {
  name: "PC / Selected",
  args: {
    label: "스킬",
    direction: "left",
    size: "pc",
    selected: true,
  },
};

// ─── Mobile (direction: upper) ────────────────────────────

export const MB_Unselected: Story = {
  name: "Mobile / Unselected",
  args: {
    label: "패시브",
    direction: "upper",
    size: "mb",
    selected: false,
  },
};

export const MB_Selected: Story = {
  name: "Mobile / Selected",
  args: {
    label: "패시브",
    direction: "upper",
    size: "mb",
    selected: true,
  },
};

// ─── Tab Group Example ────────────────────────────────────

export const TabGroup: Story = {
  name: "Tab Group (PC)",
  args: {
    label: "스킬",
    direction: "left",
    size: "pc",
    selected: true,
  },
  render: (args) => (
    <div className="flex gap-1">
      <Tags {...args} />
      <Tags label="패시브" direction="left" size="pc" selected={false} />
      <Tags label="키워드" direction="left" size="pc" selected={false} />
    </div>
  ),
};

export const TabGroupMobile: Story = {
  name: "Tab Group (Mobile)",
  args: {
    label: "스킬",
    direction: "upper",
    size: "mb",
    selected: true,
  },
  render: (args) => (
    <div className="flex gap-1">
      <Tags {...args} />
      <Tags label="패시브" direction="upper" size="mb" selected={false} />
      <Tags label="키워드" direction="upper" size="mb" selected={false} />
    </div>
  ),
};
