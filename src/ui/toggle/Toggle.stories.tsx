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
        component:
          "상태를 전환(On/Off)할 수 있는 Toggle 컴포넌트입니다. 색상 테마와 크기 옵션을 지원합니다.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    color: {
      control: "radio",
      options: ["color-1", "color-2"],
      description: "Toggle의 색상 테마를 설정합니다.",
      table: {
        defaultValue: { summary: "color-1" },
      },
    },
    size: {
      control: "radio",
      options: ["lg", "sm"],
      description: "Toggle의 크기를 설정합니다.",
      table: {
        defaultValue: { summary: "lg" },
      },
    },
    isToggled: {
      control: "boolean",
      description: "Toggle의 활성화(On) 상태 여부입니다.",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    disabled: {
      control: "boolean",
      description: "Toggle의 비활성화 상태를 설정합니다.",
    },
  },
  args: {
    onClick: fn(),
    isToggled: false,
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    color: "color-1",
    size: "lg",
  },
};

export const Color: Story = {
  args: {
    color: "color-2",
    isToggled: true,
  },
  parameters: {
    controls: { include: ["color", "isToggled"] },
  },
};

export const Size: Story = {
  args: {
    size: "sm",
  },
  parameters: {
    controls: { include: ["size"] },
  },
};

export const Toggled: Story = {
  args: {
    isToggled: true,
  },
  parameters: {
    controls: { include: ["isToggled"] },
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  parameters: {
    controls: { include: ["disabled"] },
  },
};
