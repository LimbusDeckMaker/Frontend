/** @type {import('tailwindcss').Config} */

import withMT from "@material-tailwind/react/utils/withMT";
import colors from "tailwindcss/colors";
import tailwindcssAnimate from "tailwindcss-animate";

module.exports = withMT({
  content: ["./src/**/*.{html,ts,js,jsx,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        /** E.G.O 침식 스킬 카드 — 안쪽 빨강 포인트 (`shadow-inner-red`) */
        "inner-red": "inset 0 0 20px rgb(188 28 28)",
        "pack-guide": "4px 4px 6px 0 #170C0A",
        "gift-frame": "inset 0 0 0 5px #170C0A",
        "primary-ring": "0 0 0 2px #996633",
      },

      colors: {
        /* Primary */
        "primary-100": "#FFD7AC",
        "primary-200": "#996633",
        "primary-300": "#6D421A",
        "primary-400": "#3A2716",
        "primary-450": "#281910",
        "primary-500": "#170C0A",

        /* Character Colors */
        yi: "#D4E1E8",
        fau: "#FFB1B4",
        don: "#FFEF23",
        ryo: "#CF0000",
        meu: "#293B95",
        hong: "#5BFFDE",
        heath: "#4E3076",
        ish: "#FF9500",
        rodi: "#820000",
        sinc: "#8B9C15",
        outis: "#325339",
        greg: "#69350B",

        /* Grade */
        "grade-1": colors.gray[400],
        "grade-2": "#FF0000",
        "grade-3": "#FFEF23",

        /* Resistance */
        "res-red": "#7A332B", // 분노
        "res-orange": "#B36A3F", // 색욕
        "res-yellow": "#D18F3A", // 나태
        "res-green": "#6B7F3E", // 탐식
        "res-blue": "#3F6270", // 우울
        "res-navy": "#2E4C7A", // 오만
        "res-purple": "#5A3E72", // 질투

        /* Figma resource accents */
        "resource-red": "#BE3828",
        "resource-orange": "#D56823",
        "resource-yellow": "#F9A32A",

        /* Tier */
        "tier-sss": "#F64B7C", // 분홍/자주
        "tier-ss": "#F35542", // 붉은 벽돌
        "tier-s": "#FF812F", // 진한 오렌지
        "tier-a": "#FFAC38", // 밝은 오렌지
        "tier-b": "#FFD11B", // 노랑
        "tier-c": "#A9E73C", // 초록/라임
        "tier-d": "#74EC56", // 연두
      },

      /**
       * Font Family (이전 설정 그대로 유지)
       */
      fontFamily: {
        pretendard: ["Pretendard", "system-ui", "sans-serif"],
        sans: ["GmarketSansMedium", "Roboto", "sans-serif"],
        title: ["KOTRA_BOLD", "sans-serif"],
        sansBold: ["GmarketSansBold", "sans-serif"],
        sansLight: ["GmarketSansLight", "sans-serif"],
        number: ["HSSaemaul-Regular", "sans-serif"],
        eng: ["SEBANG Gothic", "sans-serif"],
        content: ["SCDream5", "sans-serif"],
        roboto: ["Roboto", "sans-serif"],
      },

      /**
       * Font Size (Design System 기준)
       */
      fontSize: {
        /* PC */
        "pc-display": "50px",
        "pc-headline": "45px",
        "pc-title": "35px",
        "pc-deck-title": "32px",
        "pc-modal-title": "42px",
        "pc-modal-arrow": "38px",
        "pc-pack-index": "115px",
        "pc-pack-plus": "72px",
        "pc-emphasis": "55px",
        "pc-select-index": "41px",
        "pc-card-title": "25px",
        "pc-body-lg": "24px",
        "pc-deck-text": "21px",
        "pc-body": "19px",
        "pc-control": "17px",
        "pc-input": "15px",
        "pc-small": "13px",
        "pc-xs": "11px",
        "pc-caption": "12px",

        /* Mobile */
        "m-display": "30px",
        "m-title": "21px",
        "m-body-lg": "19px",
        "m-body": "16px",
        "m-caption": "12px",
        "2xs": "10px",
      },
    },
  },

  plugins: [tailwindcssAnimate],
});
