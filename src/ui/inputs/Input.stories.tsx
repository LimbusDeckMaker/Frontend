import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { LuSearch } from "react-icons/lu";

import { Input } from "./Input";

const meta = {
  title: "UI/Input",
  component: Input,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `Input 컴포넌트입니다.

**Size**: pc (609×45) | mb (320×45)
**Radius**: square (R5) | round (R20)
**BgColor**: default (dark) | light
**Icon**: No Icon | Left Icon | Right Icon
**State**: Basics (placeholder 표시) → Typing (포커스 시 ring)`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    bgColor: {
      control: "radio",
      options: ["default", "light"],
      description: "배경색 (default: 어두운, light: 밝은)",
      table: { defaultValue: { summary: "default" } },
    },
    size: {
      control: "radio",
      options: ["pc", "mb"],
      description: "크기 (pc: 609×45, mb: 320×45)",
      table: { defaultValue: { summary: "pc" } },
    },
    radius: {
      control: "radio",
      options: ["square", "round"],
      description: "모서리 (square: R5, round: R20)",
      table: { defaultValue: { summary: "square" } },
    },
    leftIcon: { control: false, description: "왼쪽 아이콘" },
    rightIcon: { control: false, description: "오른쪽 아이콘" },
    placeholder: { control: "text", description: "플레이스홀더 텍스트" },
    disabled: { control: "boolean", description: "비활성화" },
  },
  args: { onChange: fn() },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Size: PC ─────────────────────────────────────────────

export const PC_Default: Story = {
  name: "PC / Square / No Icon",
  args: {
    size: "pc",
    radius: "square",
    bgColor: "default",
    placeholder: "검색어를 입력하세요",
  },
};

export const PC_Round: Story = {
  name: "PC / Round / No Icon",
  args: {
    size: "pc",
    radius: "round",
    bgColor: "default",
    placeholder: "검색어를 입력하세요",
  },
};

export const PC_LeftIcon: Story = {
  name: "PC / Square / Left Icon",
  args: {
    size: "pc",
    radius: "square",
    bgColor: "default",
    leftIcon: <LuSearch />,
    placeholder: "검색어를 입력하세요",
  },
};

export const PC_Round_LeftIcon: Story = {
  name: "PC / Round / Left Icon",
  args: {
    size: "pc",
    radius: "round",
    bgColor: "default",
    leftIcon: <LuSearch />,
    placeholder: "검색어를 입력하세요",
  },
};

export const PC_Light: Story = {
  name: "PC / Light Background",
  args: {
    size: "pc",
    radius: "square",
    bgColor: "light",
    placeholder: "밝은 배경",
  },
};

// ─── Size: Mobile ─────────────────────────────────────────

export const MB_Default: Story = {
  name: "Mobile / Square / No Icon",
  args: {
    size: "mb",
    radius: "square",
    bgColor: "default",
    placeholder: "검색어를 입력하세요",
  },
};

export const MB_Round: Story = {
  name: "Mobile / Round / No Icon",
  args: {
    size: "mb",
    radius: "round",
    bgColor: "default",
    placeholder: "검색어를 입력하세요",
  },
};

export const MB_LeftIcon: Story = {
  name: "Mobile / Square / Left Icon",
  args: {
    size: "mb",
    radius: "square",
    bgColor: "default",
    leftIcon: <LuSearch />,
    placeholder: "검색어를 입력하세요",
  },
};

// ─── State ────────────────────────────────────────────────

export const Disabled: Story = {
  name: "State: Disabled",
  args: {
    size: "pc",
    radius: "square",
    bgColor: "default",
    placeholder: "비활성화됨",
    disabled: true,
  },
};
