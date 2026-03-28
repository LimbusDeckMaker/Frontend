import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

import { Button } from "./Button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "사용자 상호작용을 위한 Button 컴포넌트입니다. 다양한 크기, 색상, 아이콘 옵션을 지원합니다.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    colorVariation: {
      control: "select",
      options: [
        "default",
        "color-1",
        "color-2",
        "color-3",
        "color-4",
        "color-4.5",
      ],
      description: "버튼의 색상 테마를 설정합니다.",
      table: {
        defaultValue: { summary: "default" },
      },
    },
    size: {
      control: "select",
      options: [
        "pc-large",
        "pc-small",
        "pc-tiny",
        "pc-sq-medium",
        "pc-sq-tiny",
        "mb-large",
        "mb-small",
        "mb-tiny",
        "mb-sq-medium",
        "mb-sq-tiny",
        "fit",
        "fit-sm",
      ],
      description:
        "버튼의 크기를 설정합니다. fit/fit-sm은 width·height를 제외하고, 부모가 크기 제어.",
      table: {
        defaultValue: { summary: "pc-large" },
      },
    },
    radius: {
      control: "radio",
      options: ["5", "10", "15", "full"],
      description: "버튼의 모서리 둥글기를 설정합니다.",
      table: {
        defaultValue: { summary: "5" },
      },
    },
    width: {
      control: "radio",
      options: ["auto", "full"],
      description: "버튼의 너비를 설정합니다.",
      table: {
        defaultValue: { summary: "auto" },
      },
    },
    leftIcon: {
      control: false,
      description: "버튼 텍스트 왼쪽에 표시될 아이콘입니다.",
    },
    rightIcon: {
      control: false,
      description: "버튼 텍스트 오른쪽에 표시될 아이콘입니다.",
    },
    disabled: {
      control: "boolean",
      description: "버튼의 비활성화 상태를 설정합니다.",
    },
    children: {
      control: "text",
      description: "버튼 내부의 텍스트 또는 요소입니다.",
    },
  },
  args: {
    onClick: fn(),
    children: "Button",
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    size: "pc-large",
    radius: "5",
    colorVariation: "default",
    children: "Playground",
  },
};

export const Color: Story = {
  args: {
    colorVariation: "color-1",
    children: "Color Variation",
  },
  parameters: {
    controls: { include: ["colorVariation", "children"] },
  },
};

export const Size: Story = {
  args: {
    size: "pc-small",
    children: "Size Variation",
  },
  parameters: {
    controls: { include: ["size", "children"] },
  },
};

export const Radius: Story = {
  args: {
    radius: "full",
    children: "Radius Variation",
  },
  parameters: {
    controls: { include: ["radius", "children"] },
  },
};

export const LeftIcon: Story = {
  args: {
    leftIcon: <FaCheckCircle />,
    children: "Left Icon",
  },
  parameters: {
    controls: { include: ["children"] },
  },
};

export const RightIcon: Story = {
  args: {
    rightIcon: <FaRegCircle />,
    children: "Right Icon",
  },
  parameters: {
    controls: { include: ["children"] },
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Disabled",
  },
  parameters: {
    controls: { include: ["disabled", "children"] },
  },
};
