import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SkillCard } from "./SkillCard";

const meta = {
  title: "UI/SkillCard",
  component: SkillCard,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `스킬 카드 컴포넌트입니다.

**color**: anger(분노) | lust(색욕) | sloth(나태) | gluttony(탐식) | gloom(우울) | pride(오만) | envy(질투) | passive
**colorOpacity**: Linear gradient 0%/60%~86%/0%
**skillImageSize**: 208×208
**skillImageOpacity**: Radial gradient 0%/40%~100%/0%
**option**: attackTypeImage, coinImage, attackLevel, basePower, coinPower, EGO resource (RES/OWN)`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    color: {
      control: "select",
      options: [
        "anger",
        "lust",
        "sloth",
        "gluttony",
        "gloom",
        "pride",
        "envy",
        "passive",
      ],
      description: "죄악 속성 컬러",
    },
    skillName: {
      control: "text",
      description: "스킬 이름",
    },
    skillImage: {
      control: "text",
      description: "스킬 이미지 URL",
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SkillCard>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Sin Colors ───────────────────────────────────────────

export const Anger: Story = {
  name: "Color: 분노 (Anger)",
  args: {
    color: "anger",
    skillName: "단죄의 참격",
    option: {
      attackLevel: 3,
      basePower: 6,
      coinPower: 4,
    },
  },
};

export const Lust: Story = {
  name: "Color: 색욕 (Lust)",
  args: {
    color: "lust",
    skillName: "유혹의 일격",
    option: {
      attackLevel: 2,
      basePower: 4,
      coinPower: 6,
    },
  },
};

export const Sloth: Story = {
  name: "Color: 나태 (Sloth)",
  args: {
    color: "sloth",
    skillName: "나른한 타격",
    option: {
      attackLevel: 1,
      basePower: 8,
      coinPower: 2,
    },
  },
};

export const Gluttony: Story = {
  name: "Color: 탐식 (Gluttony)",
  args: {
    color: "gluttony",
    skillName: "포식의 일격",
    option: {
      attackLevel: 2,
      basePower: 5,
      coinPower: 5,
    },
  },
};

export const Gloom: Story = {
  name: "Color: 우울 (Gloom)",
  args: {
    color: "gloom",
    skillName: "침잠의 파동",
    option: {
      attackLevel: 3,
      basePower: 7,
      coinPower: 3,
    },
  },
};

export const Pride: Story = {
  name: "Color: 오만 (Pride)",
  args: {
    color: "pride",
    skillName: "오만한 질주",
    option: {
      attackLevel: 2,
      basePower: 6,
      coinPower: 4,
    },
  },
};

export const Envy: Story = {
  name: "Color: 질투 (Envy)",
  args: {
    color: "envy",
    skillName: "질투의 발톱",
    option: {
      attackLevel: 1,
      basePower: 5,
      coinPower: 3,
    },
  },
};

export const Passive: Story = {
  name: "Color: Passive",
  args: {
    color: "passive",
    skillName: "패시브 효과",
    option: {
      attackLevel: 1,
      basePower: 3,
      coinPower: 2,
    },
  },
};

// ─── With Options ─────────────────────────────────────────

export const WithEGOResource: Story = {
  name: "With EGO Resource (OWN)",
  args: {
    color: "anger",
    skillName: "E.G.O 스킬",
    option: {
      attackLevel: 4,
      basePower: 10,
      coinPower: 6,
      egoResource: "OWN",
    },
  },
};

export const WithEGOResourceRES: Story = {
  name: "With EGO Resource (RES)",
  args: {
    color: "gloom",
    skillName: "E.G.O 방어",
    option: {
      attackLevel: 2,
      basePower: 5,
      coinPower: 3,
      egoResource: "RES",
    },
  },
};

export const Minimal: Story = {
  name: "Minimal (Name Only)",
  args: {
    color: "pride",
    skillName: "스킬 이름만",
  },
};
