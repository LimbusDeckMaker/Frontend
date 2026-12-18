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

        /* 인격 카드 테두리 (등급 1은 primary-200 사용) */
        "grade-border-2": "#BE3828",
        "grade-border-3": "#F9A32A",

        /* Resistance */
        "res-red": "#7A332B", // 분노
        "res-orange": "#B36A3F", // 색욕
        "res-yellow": "#D18F3A", // 나태
        "res-green": "#6B7F3E", // 탐식
        "res-blue": "#3F6270", // 우울
        "res-navy": "#2E4C7A", // 오만
        "res-purple": "#5A3E72", // 질투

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
        "pc-body-lg": "24px",
        "pc-body": "19px",
        "pc-caption": "12px",

        /* Mobile */
        "m-display": "30px",
        "m-title": "21px",
        "m-body-lg": "19px",
        "m-body": "16px",
        "m-caption": "12px",
        "2xs": "10px",
      },

      /**
       * 메인 추천 많은 리뷰 — 채팅창처럼 목록 전체가 한 칸(--slot, PopularReviewList에서 정의) 올라가고
       * 새 줄은 아래에서 떠오르며 나타나고, 맨 위 줄은 흐려지며 밀려나감
       */
      keyframes: {
        "review-rise": {
          from: { transform: "translateY(var(--slot))" },
          to: { transform: "translateY(0)" },
        },
        "review-fade-in": {
          from: { opacity: "0", transform: "translateY(30%) scale(0.98)" },
          to: { opacity: "1", transform: "none" },
        },
        "review-fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        /** 메인 배너 스크롤 아이콘 화살표 — 아래로 내려갔다 돌아오기 반복 (SVG path라 px = viewBox 단위) */
        "scroll-arrow-bob": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(8px)" },
        },
      },
      animation: {
        "scroll-arrow-bob": "scroll-arrow-bob 1.6s ease-in-out infinite",
        "review-rise": "review-rise 450ms cubic-bezier(0.22, 1, 0.36, 1)",
        "review-fade-in": "review-fade-in 450ms cubic-bezier(0.22, 1, 0.36, 1)",
        "review-fade-out": "review-fade-out 300ms ease-out forwards",
      },
    },
  },

  plugins: [tailwindcssAnimate],
});
