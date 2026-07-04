// ESLint 9 flat config — eslint-config-next 16의 네이티브 flat preset 사용 (FlatCompat 불필요)
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import storybook from "eslint-plugin-storybook";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "storybook-static/**",
      "public/**",
      "src/scripts/**", // 번들 제외 크롤링/파싱 스크립트 (Node, 별도 규칙)
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  prettier,
  ...storybook.configs["flat/recommended"],
];

export default eslintConfig;
