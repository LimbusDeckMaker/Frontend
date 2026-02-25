import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { Input } from "./Input";
import { LuSearch } from "react-icons/lu"; // 아이콘 예시를 위해 임포트

const meta = {
  title: "UI/Input",
  component: Input,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "사용자 입력을 받기 위한 Input 컴포넌트입니다. 다양한 크기와 아이콘 옵션을 지원합니다.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    bgColor: {
      control: "radio",
      options: ["default", "light"],
      description: "Input의 배경색을 설정합니다.",
      table: {
        defaultValue: { summary: "default" },
      },
    },
    size: {
      control: "radio",
      options: ["pc", "mb"],
      description: "Input의 크기를 설정합니다. (pc: 609px, mb: 320px)",
      table: {
        defaultValue: { summary: "pc" },
      },
    },
    radius: {
      control: "radio",
      options: ["square", "round"],
      description: "Input의 모서리 둥글기를 설정합니다.",
      table: {
        defaultValue: { summary: "square" },
      },
    },
    leftIcon: {
      control: false,
      description: "Input 왼쪽에 표시될 아이콘 요소입니다.",
    },
    rightIcon: {
      control: false,
      description: "Input 오른쪽에 표시될 아이콘 요소입니다.",
    },
    placeholder: {
      control: "text",
      description: "입력 필드에 표시될 도움말 텍스트입니다.",
    },
    disabled: {
      control: "boolean",
      description: "Input의 비활성화 상태를 설정합니다.",
    },
  },
  args: {
    onChange: fn(),
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    size: "pc",
    radius: "square",
    placeholder: "Playground",
  },
};

export const Color: Story = {
  args: {
    bgColor: "light",
    placeholder: "밝은 배경색",
  },
  parameters: {
    controls: { include: ["bgColor", "placeholder"] },
  },
};

export const Size: Story = {
  args: {
    size: "mb",
    placeholder: "모바일 사이즈 입력 필드",
  },
  parameters: {
    controls: { include: ["size", "placeholder"] },
  },
};

export const Round: Story = {
  args: {
    radius: "round",
    placeholder: "둥근 모서리 입력 필드",
  },
  parameters: {
    controls: { include: ["radius", "placeholder"] },
  },
};

export const LeftIcon: Story = {
  args: {
    leftIcon: <LuSearch />,
    placeholder: "왼쪽 아이콘 포함",
  },
  parameters: {
    controls: { include: ["placeholder"] },
  },
};

export const RightIcon: Story = {
  args: {
    rightIcon: <LuSearch />,
    placeholder: "오른쪽 아이콘 포함",
  },
  parameters: {
    controls: { include: ["placeholder"] },
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: "비활성화됨",
  },
  parameters: {
    controls: { include: ["disabled", "placeholder"] },
  },
};
