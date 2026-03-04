import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Layout from "./Layout";

const meta = {
  title: "ui/Layout",
  component: Layout,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
  argTypes: {
    isMobile: {
      control: "boolean",
      description: "모바일 화면 강제 적용",
    },
  },
  args: {
    isMobile: false,
  },
} satisfies Meta<typeof Layout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Padding: Story = {
  args: {
    // children prop은 render 함수에서 제공되므로, 타입 에러를 피하기 위해 null로 설정
    children: null,
  },
  render: (args) => (
    <div className="bg-primary-450 py-4">
      <Layout {...args}>
        <div className="bg-primary-200 h-48 flex flex-col items-center justify-center">
          <p className="text-white">
            콘텐츠 영역입니다. 화면 크기를 조절하여 패딩 변경을 확인하세요.
          </p>
          <p className="text-white">(모바일: px-3, 데스크탑: md:px-16)</p>
        </div>
      </Layout>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Layout 컴포넌트의 반응형 패딩을 보여주는 스토리입니다. 바깥의 어두운 영역(`bg-primary-450`)은 전체 너비를, 안쪽의 밝은 영역(`bg-primary-200`)은 Layout 내부의 콘텐츠 영역을 나타냅니다. 패딩(`작은 화면에서는 px-3`, `큰 화면에서는 md:px-16`)은 두 색상 영역 사이의 공간입니다. `isMobile` 컨트롤을 true로 설정하면 데스크탑에서도 모바일 패딩을 확인할 수 있습니다.",
      },
    },
  },
};
