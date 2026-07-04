import type { Preview } from "@storybook/nextjs-vite";
import React from "react";
import "../src/app/globals.css";
import Layout from "../src/ui/layout/Layout";

const preview: Preview = {
  decorators: [
    (Story, context) => {
      // Layout 스토리는 자체 레이아웃 데모가 있으므로 데코레이터 스킵
      if (context.title?.startsWith("ui/Layout")) {
        return <Story />;
      }
      return (
        <div className="min-h-screen bg-primary-450 py-4">
          <Layout>
            <Story />
          </Layout>
        </div>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
};

export default preview;
